import { prismaPostgres } from "@/lib/prisma.postgres";
import { AgentRepository } from "@/repositories/prisma/agent.repository";
import { PastoralRepository } from "@/repositories/prisma/pastoral.repository";
import type { CreatePastoralInput } from "@/repositories/interfaces/pastoral.repository.interface";

// AJUSTE AQUI: nomes e valores iniciais. `null` = sem limite.
// Depois o coordenador pode mudar tudo pelo sistema.
const PASTORALS: Omit<CreatePastoralInput, "coordinatorId">[] = [
    {
        name: "Ação Social",
        enrollmentMode: "MONTHLY_QUOTA",
        capacity: null, // vagas de inscrição (preencher se houver limite)
        absenceLimitMonths: 3, // 3 meses seguidos sem atendimento
        justificationPreventsLoss: true, // justificar a falta evita a perda
    },
    {
        name: "Pão e Sopa",
        enrollmentMode: "FREE_DEMAND",
        serviceLimitPerActivity: null, // atendimentos por atividade (preencher, ex.: 80)
    },
];

async function main(): Promise<void> {
    const coordinator = (await new AgentRepository().findAll()).find(
        (a) => a.accessLevel === "COORDENADOR"
    );
    if (!coordinator) {
        throw new Error("Nenhum coordenador encontrado. Rode antes o seed do primeiro coordenador.");
    }

    const pastoralRepo = new PastoralRepository();
    const existing = await pastoralRepo.findAll();

    for (const pastoral of PASTORALS) {
        if (existing.some((p) => p.name.toLowerCase() === pastoral.name.toLowerCase())) {
            console.log(`"${pastoral.name}" já existe, não alterada.`);
            continue;
        }
        const created = await pastoralRepo.create({ ...pastoral, coordinatorId: coordinator.userId });
        console.log(`"${created.name}" criada (id ${created.id}, modo ${created.enrollmentMode}).`);
    }
}

main()
    .catch((error) => {
        console.error("Erro:", error instanceof Error ? error.message : error);
        process.exitCode = 1;
    })
    .finally(() => prismaPostgres.$disconnect());