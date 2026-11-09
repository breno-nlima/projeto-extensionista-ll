import { normalizeBrazilianPhone } from "@/business-rules/notification.rules";
import type { Recipient } from "@/repositories/interfaces/recipient.repository.interface";

export const MAX_BROADCAST_TARGETS = 500;

export type ContactCheck =
    | { allowed: true; phone: string }
    | { allowed: false; reason: "NO_CONSENT" | "INVALID_PHONE" };

// LGPD: só se fala por WhatsApp com quem autorizou, e só com celular brasileiro válido.
export function checkWhatsappContact(recipient: {
    whatsappConsentAt: Date | null;
    user: { phone: string | null };
}): ContactCheck {
    if (!recipient.whatsappConsentAt) return { allowed: false, reason: "NO_CONSENT" };
    const phone = normalizeBrazilianPhone(recipient.user.phone);
    if (!phone) return { allowed: false, reason: "INVALID_PHONE" };
    return { allowed: true, phone };
}

export type BroadcastTarget = { recipientId: number; name: string; phone: string };

export type BroadcastSelection = {
    targets: BroadcastTarget[];
    skippedNoConsent: number;
    skippedInvalidPhone: number;
};

export function selectBroadcastTargets(
    recipients: Recipient[],
    risk?: "BAIXO" | "MEDIO" | "ALTO"
): BroadcastSelection {
    const selection: BroadcastSelection = { targets: [], skippedNoConsent: 0, skippedInvalidPhone: 0 };

    for (const recipient of recipients) {
        if (risk && recipient.vulnerabilityRisk !== risk) continue;

        const contact = checkWhatsappContact(recipient);
        if (!contact.allowed) {
            if (contact.reason === "NO_CONSENT") selection.skippedNoConsent++;
            else selection.skippedInvalidPhone++;
            continue;
        }
        selection.targets.push({ recipientId: recipient.userId, name: recipient.user.name, phone: contact.phone });
    }
    return selection;
}