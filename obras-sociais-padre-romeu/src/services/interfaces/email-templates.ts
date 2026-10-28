import { TOKEN_TTL_HOURS, type TokenPurpose } from "@/business-rules/auth.rules";

const INSTITUTION = "Obras Sociais Padre Romeu";

export function buildPasswordEmail(
    purpose: TokenPurpose,
    name: string,
    link: string
): { subject: string; text: string } {
    const hours = TOKEN_TTL_HOURS[purpose];
    const validity = hours === 1 ? "1 hora" : `${hours} horas`;

    if (purpose === "INVITE") {
        return {
            subject: `Defina sua senha de acesso - ${INSTITUTION}`,
            text:
                `Olá, ${name}!\n\n` +
                `O seu acesso ao sistema das ${INSTITUTION} foi criado. ` +
                `Para definir sua senha, abra o link abaixo (válido por ${validity}):\n\n${link}\n\n` +
                `Se você não esperava este e-mail, pode ignorá-lo.`,
        };
    }

    return {
        subject: `Redefinição de senha - ${INSTITUTION}`,
        text:
            `Olá, ${name}!\n\n` +
            `Recebemos um pedido para redefinir a sua senha. ` +
            `Abra o link abaixo para criar uma nova (válido por ${validity}):\n\n${link}\n\n` +
            `Se não foi você, ignore este e-mail: a sua senha atual continua valendo.`,
    };
}