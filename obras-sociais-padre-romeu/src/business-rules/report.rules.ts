// RN08/RN09 — contar PESSOAS únicas atendidas, nunca número de atendimentos.
// Regra pura: recebe linhas cruas de Service (já filtradas por pastoral/mês
// pelo repository) e devolve a contagem de beneficiários distintos.

export type ServiceRecordForReport = {
    recipientId: number | null; 
};

export function countUniqueRecipients(records: ServiceRecordForReport[]): number {
    const uniqueIds = new Set(
        records.map((r) => r.recipientId).filter((id): id is number => id !== null)
    );
    return uniqueIds.size;
}