import { container } from "@/lib/container";
import { withActor, parseBody, parseId } from "@/lib/http/controller";
import { respond } from "@/lib/http/respond";
import { whatsappConsentSchema } from "@/lib/http/schemas/recipient";

type Context = { params: Promise<{ id: string }> };

/**
 * PUT /api/recipients/:id/whatsapp-consent
 * { "consented": true }  registra o consentimento (exige celular válido)
 * { "consented": false } revoga
 */
export async function PUT(request: Request, { params }: Context) {
    return withActor(async (actor) => {
        const id = parseId((await params).id);
        if (!id.ok) return id.response;

        const body = await parseBody(request, whatsappConsentSchema);
        if (!body.ok) return body.response;

        return respond(
            await container.recipientService.setWhatsappConsent(actor, id.data, body.data.consented)
        );
    });
}