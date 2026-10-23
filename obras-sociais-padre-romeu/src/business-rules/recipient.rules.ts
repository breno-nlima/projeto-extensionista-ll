import { cpf as cpfValidator } from "cpf-cnpj-validator";

// RN01 — não recriar a pessoa se ela já existe em outra pastoral.
export type RecipientRegistrationDecision =
    | { action: "USE_EXISTING"; existingUserId: number }
    | { action: "CREATE_NEW" };

export function decideRecipientRegistration(
    existingUser: { id: number } | null
): RecipientRegistrationDecision {
    if (existingUser) {
        return { action: "USE_EXISTING", existingUserId: existingUser.id };
    }
    return { action: "CREATE_NEW" };
    }

// Apoia a RN01: um CPF mal digitado não deveria nem chegar a ser usado como
// chave de busca. NÃO implementa a RN12 (documento não obrigatório) — isso
// depende do identificador alternativo, que está pendente de validação.
export type CpfValidationResult = { valid: true } | { valid: false; reason: string };

export function validateCpfFormat(cpf: string): CpfValidationResult {
    if (!cpfValidator.isValid(cpf)) {
        return { valid: false, reason: "CPF inválido" };
    }
    return { valid: true };
}

// Apoia a RN03: renda não pode ser negativa — evita que um erro de input
// contamine os relatórios de risco de vulnerabilidade.
//
// `DecimalLike` existe pra aceitar o Decimal do Prisma sem importar nada de
// `generated/` (que não vai pro Git). Qualquer objeto com `.toNumber()`
// serve — não precisamos saber se é o Decimal do Prisma ou outra lib.
type DecimalLike = { toNumber: () => number };

export type IncomeValidationResult = { valid: true } | { valid: false; reason: string };

export function validateIndividualIncome(
    income: number | DecimalLike | undefined
): IncomeValidationResult {
    if (income === undefined) return { valid: true };

    const value = typeof income === "number" ? income : income.toNumber();

    if (value < 0) {
        return { valid: false, reason: "Renda individual não pode ser negativa" };
    }
    return { valid: true };
}