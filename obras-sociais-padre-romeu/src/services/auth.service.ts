import type { ICredentialRepository } from "@/repositories/interfaces/credential.repository.interface";
import type { IAuditLogRepository } from "@/repositories/interfaces/audit-log.repository.interface";
import type { IPasswordHasher, ITokenGenerator } from "@/services/interfaces/security";
import type { IEmailSender } from "@/services/interfaces/email-sender";
import type { IUnitOfWork } from "@/services/interfaces/unit-of-work";
import { canManageAgentAccounts } from "@/business-rules/acess-control.rules";
import {
    exceedsPasswordLimit,
    isLinkRequestAllowed,
    isSessionStale,
    isTokenUsable,
    LINK_WINDOW_MS,
    normalizeEmail,
    tokenExpiresAt,
    validateEmailFormat,
    validatePasswordStrength,
    type TokenPurpose,
} from "@/business-rules/auth.rules";
import { buildPasswordEmail } from "@/services/interfaces/email-templates";
import { auditSafely } from "@/services/audit";
import { ok, fail, type Result, type Actor } from "@/services/result";

// Caminho da página de definir senha. Ajustamos quando criarmos a tela.
const SET_PASSWORD_PATH = "/definir-senha";

export class AuthService {
    private dummyHash: Promise<string> | null = null;

    constructor(
        private readonly credentialRepo: ICredentialRepository,
        private readonly hasher: IPasswordHasher,
        private readonly tokens: ITokenGenerator,
        private readonly emailSender: IEmailSender,
        private readonly uow: IUnitOfWork,
        private readonly auditRepo: IAuditLogRepository,
        private readonly appBaseUrl: string,
        private readonly now: () => Date = () => new Date()
    ) {}

    // Hash falso, usado para gastar o mesmo tempo quando o e-mail não existe.
    private getDummyHash(): Promise<string> {
        this.dummyHash ??= this.hasher.hash(this.tokens.generate().token);
        return this.dummyHash;
    }

    async login(email: string, password: string): Promise<Result<Actor>> {
        const failure = fail("UNAUTHENTICATED", "E-mail ou senha inválidos.");
        if (exceedsPasswordLimit(password)) return failure;

        const credentials = await this.credentialRepo.findCredentialsByEmail(normalizeEmail(email));

        if (!credentials || !credentials.passwordHash) {
            // Mesmo custo de uma verificação real: o tempo de resposta não revela se o e-mail existe.
            await this.hasher.verify(password, await this.getDummyHash());
            return failure;
        }

        if (!(await this.hasher.verify(password, credentials.passwordHash))) return failure;
        return ok({ userId: credentials.userId, accessLevel: credentials.accessLevel });
    }

    // Gera o token, grava só o hash dele e manda o link por e-mail.
    private async issueLink(
        purpose: TokenPurpose,
        agent: { userId: number; name: string; email: string }
    ): Promise<void> {
        const now = this.now();
        const { token, tokenHash } = this.tokens.generate();

        await this.credentialRepo.invalidateOpenTokens(agent.userId, now, purpose);
        await this.credentialRepo.createToken({
            agentId: agent.userId,
            tokenHash,
            purpose,
            expiresAt: tokenExpiresAt(purpose, now),
        });

        const baseUrl = this.appBaseUrl.replace(/\/+$/, "");
        const link = `${baseUrl}${SET_PASSWORD_PATH}?token=${encodeURIComponent(token)}`;
        await this.emailSender.send({ to: agent.email, ...buildPasswordEmail(purpose, agent.name, link) });
    }

    // SEM checagem de permissão: só deve ser chamado por outro service que já conferiu
    // (ex.: AgentService.create). A ação direta do coordenador é o sendInvite.
    async deliverInvite(agentId: number): Promise<Result<{ userId: number }>> {
        const credentials = await this.credentialRepo.findCredentialsById(agentId);
        if (!credentials) return fail("NOT_FOUND", "Agente não encontrado.");
        if (!credentials.email) return fail("VALIDATION", "O agente não tem e-mail cadastrado.");
        if (credentials.passwordHash) {
            return fail("CONFLICT", "Este agente já definiu a senha. Ele pode usar a opção 'esqueci minha senha'.");
        }

        try {
            await this.issueLink("INVITE", { userId: agentId, name: credentials.name, email: credentials.email });
        } catch (error) {
            console.error(`Falha ao enviar convite (agente ${agentId})`, error);
            return fail("EXTERNAL_FAILURE", "Não foi possível enviar o e-mail do convite. Tente novamente.");
        }
        return ok({ userId: agentId });
    }

    // Reenvio de convite pelo coordenador (e-mail que falhou, agentes antigos sem senha).
    async sendInvite(actor: Actor, agentId: number): Promise<Result<{ userId: number }>> {
        if (!canManageAgentAccounts(actor.accessLevel)) {
            return fail("FORBIDDEN", "Apenas coordenadores podem enviar convites.");
        }
        const result = await this.deliverInvite(agentId);
        if (result.ok) await auditSafely(this.auditRepo, actor, "ENVIAR_CONVITE", "agent", agentId);
        return result;
    }

    // Chamado pelo AgentService quando o e-mail de login de um agente muda.
    // Convites em aberto (enviados ao e-mail antigo) deixam de valer; se o agente ainda
    // não tem senha, um convite novo vai para o e-mail novo.
    async handleEmailChanged(agentId: number): Promise<void> {
        await this.credentialRepo.invalidateOpenTokens(agentId, this.now());
        const credentials = await this.credentialRepo.findCredentialsById(agentId);
        if (credentials && !credentials.passwordHash) {
            await this.deliverInvite(agentId); // se falhar, já registra no console; o coordenador pode reenviar
        }
    }

    // Resposta sempre igual, exista o e-mail ou não: não dá pra descobrir quem é agente.
    async requestPasswordReset(email: string): Promise<Result<null>> {
        const normalized = normalizeEmail(email);

        if (validateEmailFormat(normalized).valid) {
            const credentials = await this.credentialRepo.findCredentialsByEmail(normalized);
            if (credentials?.email) {
                const now = this.now();
                const recent = await this.credentialRepo.findTokenDatesSince(
                    credentials.userId,
                    new Date(now.getTime() - LINK_WINDOW_MS)
                );

                if (isLinkRequestAllowed(recent, now)) {
                    // Quem ainda não definiu a senha recebe um novo convite em vez de redefinição.
                    const purpose: TokenPurpose = credentials.passwordHash ? "RESET" : "INVITE";
                    try {
                        await this.issueLink(purpose, {
                            userId: credentials.userId,
                            name: credentials.name,
                            email: credentials.email,
                        });
                    } catch (error) {
                        console.error(`Falha ao enviar link de senha (agente ${credentials.userId})`, error);
                    }
                }
            }
        }
        return ok(null);
    }

    // Usado tanto pelo convite quanto pela redefinição.
    async setPasswordWithToken(token: string, newPassword: string): Promise<Result<{ userId: number }>> {
        const strength = validatePasswordStrength(newPassword);
        if (!strength.valid) return fail("VALIDATION", strength.reason);

        const tokenHash = this.tokens.hash(token);
        // O hash é lento, então fica fora da transação.
        const passwordHash = await this.hasher.hash(newPassword);

        const result = await this.uow.run<Result<Actor>>(async ({ credentialRepo }) => {
            const now = this.now();
            const record = await credentialRepo.findTokenByHash(tokenHash);
            if (!record || !isTokenUsable(record, now)) {
                return fail("VALIDATION", "Link inválido ou expirado.");
            }

            // Atômico: se outra requisição já usou este link, devolve false.
            if (!(await credentialRepo.consumeToken(record.id, now))) {
                return fail("VALIDATION", "Link inválido ou expirado.");
            }

            await credentialRepo.setPassword(record.agentId, passwordHash, now);
            await credentialRepo.invalidateOpenTokens(record.agentId, now);

            const credentials = await credentialRepo.findCredentialsById(record.agentId);
            if (!credentials) return fail("VALIDATION", "Link inválido ou expirado.");
            return ok({ userId: credentials.userId, accessLevel: credentials.accessLevel });
        });

        if (!result.ok) return result;
        await auditSafely(this.auditRepo, result.data, "DEFINIR_SENHA", "agent", result.data.userId);
        return ok({ userId: result.data.userId });
    }

    // Troca de senha com o agente logado. O passwordChangedAt faz o resolveActor recusar
    // qualquer sessão emitida antes, então todas as sessões (a atual inclusive) caem.
    async changePassword(
        actor: Actor,
        currentPassword: string,
        newPassword: string
    ): Promise<Result<{ userId: number }>> {
        if (exceedsPasswordLimit(currentPassword)) return fail("VALIDATION", "Senha atual incorreta.");

        const strength = validatePasswordStrength(newPassword);
        if (!strength.valid) return fail("VALIDATION", strength.reason);

        const credentials = await this.credentialRepo.findCredentialsById(actor.userId);
        if (!credentials?.passwordHash) return fail("UNAUTHENTICATED", "Sessão inválida.");

        if (!(await this.hasher.verify(currentPassword, credentials.passwordHash))) {
            return fail("VALIDATION", "Senha atual incorreta.");
        }
        if (await this.hasher.verify(newPassword, credentials.passwordHash)) {
            return fail("VALIDATION", "A nova senha deve ser diferente da atual.");
        }

        const now = this.now();
        const newHash = await this.hasher.hash(newPassword);
        await this.credentialRepo.setPassword(actor.userId, newHash, now);
        // Links de redefinição que ainda estavam abertos deixam de valer.
        await this.credentialRepo.invalidateOpenTokens(actor.userId, now);

        await auditSafely(this.auditRepo, actor, "ALTERAR_SENHA", "agent", actor.userId);
        return ok({ userId: actor.userId });
    }

    // Chamado a cada requisição pela camada de sessão: confirma que o agente ainda existe,
    // tem senha e não trocou de senha depois da emissão da sessão.
    async resolveActor(userId: number, issuedAt: Date): Promise<Result<Actor>> {
        const credentials = await this.credentialRepo.findCredentialsById(userId);
        if (
            !credentials ||
            !credentials.passwordHash ||
            isSessionStale(issuedAt, credentials.passwordChangedAt)
        ) {
            return fail("UNAUTHENTICATED", "Sessão inválida.");
        }
        return ok({ userId, accessLevel: credentials.accessLevel });
    }
}