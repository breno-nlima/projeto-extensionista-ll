export type DonationType = "CESTA_BASICA" | "PAO_E_SOPA" | "ROUPAS_E_ENXOVAL" | "OUTROS";

const HEADQUARTERS = "Sede das Obras Sociais (Rua Conde de Irajá, 1052 - Torre)";
const CLINIC = "Ambulatório Santa Luzia (Rua José de Holanda, 1025 - Torre)";

const DONATION_TITLES: Record<DonationType, string> = {
    CESTA_BASICA: "Cesta Básica Familiar",
    PAO_E_SOPA: "Distribuição da Pastoral do Pão & Sopa",
    ROUPAS_E_ENXOVAL: "Doação de Roupas / Enxoval",
    OUTROS: "Doação das Obras Sociais",
};

export function firstNameOf(fullName: string): string {
    return fullName.trim().split(/\s+/)[0] ?? fullName;
}

export function buildDonationMessage(p: {
    name: string;
    donationType: DonationType;
    pickupDate: string;
    location?: string;
    instructions?: string;
}): string {
    return `*Obras Sociais Padre Romeu* 🕊️
Olá, *${firstNameOf(p.name)}*!

Temos uma doação disponível para a sua família:
📦 *Benefício:* ${DONATION_TITLES[p.donationType]}
📅 *Data / Horário de Retirada:* ${p.pickupDate}
📍 *Local:* ${p.location || HEADQUARTERS}
${p.instructions ? `ℹ️ *Instruções:* ${p.instructions}\n` : ""}
Lembre-se de comparecer com seu documento de identificação (RG ou CPF).

_Que Deus e Monsenhor Romeu abençoem sua família!_`;
}

export function buildAppointmentMessage(p: {
    name: string;
    specialty: string;
    dateTime: string;
    doctorName?: string;
    location?: string;
}): string {
    return `*Obras Sociais Padre Romeu* 🩺
Olá, *${firstNameOf(p.name)}*!

Confirmamos seu agendamento de saúde:
🏥 *Especialidade:* ${p.specialty}
📅 *Data e Horário:* ${p.dateTime}
${p.doctorName ? `👨‍⚕️ *Profissional:* ${p.doctorName}\n` : ""}📍 *Local:* ${p.location || CLINIC}

Por favor, chegue com 15 minutos de antecedência levando seu documento e cartão do SUS.

_Cuidar da sua saúde é nossa missão!_`;
}

export function buildCustomMessage(p: { name: string; message: string }): string {
    return `*Obras Sociais Padre Romeu* 🕊️
Olá, *${firstNameOf(p.name)}*!

${p.message}

_Fraternalmente, equipe das Obras Sociais Padre Romeu._`;
}

export function buildBroadcastMessage(p: { name: string; message: string }): string {
    return `*Obras Sociais Padre Romeu* 🕊️
Olá, *${firstNameOf(p.name)}*!

${p.message}

_Fraternalmente, Obras Sociais Padre Romeu._`;
}