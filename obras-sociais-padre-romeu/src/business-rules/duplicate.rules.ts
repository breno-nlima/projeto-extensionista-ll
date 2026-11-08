export interface PersonIdentity {
    id: number;
    name: string;
    birthDate: Date | null;
}

export function normalizeName(name: string): string {
    return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function sameDay(a: Date, b: Date): boolean {
    return a.toISOString().slice(0, 10) === b.toISOString().slice(0, 10);
}

// RN12: possível duplicidade = mesmo nome (sem acento/caixa) E mesma data de nascimento.
// Sem data de nascimento dos dois lados não há como comparar, então não gera aviso
// (evita falso positivo com nomes comuns).
export function findPossibleDuplicates(
    candidate: { name: string; birthDate?: Date | null },
    existing: PersonIdentity[],
): PersonIdentity[] {
    if (!candidate.birthDate) return [];
    const name = normalizeName(candidate.name);
    const birth = candidate.birthDate;
    return existing.filter(
    (p) =>
        p.birthDate !== null &&
        normalizeName(p.name) === name &&
        sameDay(p.birthDate, birth),
    );
}

export function validateIdentification(
    cpf: string | undefined,
    birthDate: Date | null | undefined
): string | null {
    if (!cpf && !birthDate) {
        return "Informe o CPF ou, se a pessoa não tiver, a data de nascimento.";
    }
    return null;
}