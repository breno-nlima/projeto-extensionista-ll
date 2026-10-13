// RN06 — alerta de atendimento cruzado entre pastorais.
// Regra pura: recebe a lista de atendimentos do beneficiário em OUTRAS
// pastorais (já buscada pela camada de service/repository) e decide o que
// mostrar pra quem está atendendo agora.

export type OtherPastoralAttendance = {
    pastoralId: number;
    pastoralName: string;
    lastServiceDate: Date;
};

export type CrossPastoralAlert =
    | { hasAlert: true; attendances: OtherPastoralAttendance[] }
    | { hasAlert: false };

export function detectCrossPastoralAttendance(
    otherAttendances: OtherPastoralAttendance[]
): CrossPastoralAlert {
    if (otherAttendances.length === 0) {
        return { hasAlert: false };
    }
    return { hasAlert: true, attendances: otherAttendances };
}