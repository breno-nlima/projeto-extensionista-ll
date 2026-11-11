import { container } from "@/lib/container";
import { withActor, parseBody } from "@/lib/http/controller";
import { respond } from "@/lib/http/respond";
import { createRecipientSchema } from "@/lib/http/schemas/recipient";

/** GET /api/recipients — lista; o service decide resumo ou completo pelo nível de acesso (RN02) */
export async function GET() {
    return withActor(async (actor) => respond(await container.recipientService.list(actor)));
}

/** POST /api/recipients — cadastra (RN01 + RN12) */
export async function POST(request: Request) {
    return withActor(async (actor) => {
        const body = await parseBody(request, createRecipientSchema);
        if (!body.ok) return body.response;

        const { confirmDuplicate, ...data } = body.data;
        const result = await container.recipientService.create(actor, data, { confirmDuplicate });
        if (!result.ok) return respond(result);

        switch (result.data.status) {
            case "CREATED":
                return respond(result, 201);
            case "EXISTING":
                return respond(result, 200); // CPF já cadastrado: devolve o existente, nada foi criado
            case "POSSIBLE_DUPLICATE":
                // Nada foi criado. O front mostra os candidatos e, se o agente confirmar,
                // reenvia o mesmo corpo com confirmDuplicate: true.
                return respond(result, 409);
        }
    });
}