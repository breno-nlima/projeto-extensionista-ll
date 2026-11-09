export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
export const PHOTO_URL_TTL_SECONDS = 300;
export const IMAGE_AUTHORIZATION_DEFAULT_MONTHS = 12;
export const IMAGE_AUTHORIZATION_MAX_MONTHS = 24;

const BRAZIL_OFFSET_MINUTES = -180;

export type ImageType = "image/jpeg" | "image/png" | "image/webp";

function ascii(bytes: Uint8Array, start: number, end: number): string {
    return String.fromCharCode(...bytes.slice(start, end));
}

// Descobre o tipo pelo conteúdo (assinatura do arquivo), sem confiar no que o cliente informou.
export function detectImageType(bytes: Uint8Array): ImageType | null {
    if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
        return "image/jpeg";
    }
    if (
        bytes.length >= 8 &&
        bytes[0] === 0x89 &&
        ascii(bytes, 1, 4) === "PNG" &&
        bytes[4] === 0x0d &&
        bytes[5] === 0x0a &&
        bytes[6] === 0x1a &&
        bytes[7] === 0x0a
    ) {
        return "image/png";
    }
    if (bytes.length >= 12 && ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 12) === "WEBP") {
        return "image/webp";
    }
    return null;
}

// Devolve a mensagem de erro, ou null se a foto é aceitável.
export function validatePhoto(bytes: Uint8Array): string | null {
    if (bytes.length === 0) return "Arquivo vazio.";
    if (bytes.length > MAX_PHOTO_BYTES) return "A foto deve ter no máximo 5 MB.";
    if (!detectImageType(bytes)) return "Formato não suportado. Envie uma imagem JPEG, PNG ou WebP.";
    return null;
}

// Depois do reprocessamento toda foto vira WebP.
export function buildPhotoKey(recipientId: number, uniqueId: string): string {
    return `recipients/${recipientId}/${uniqueId}.webp`;
}

export interface ImageAuthorization {
    authorizedAt: Date | null;
    expiresAt: Date | null;
    authorizedBy: string | null; // responsável legal
}

function addMonthsUtc(date: Date, months: number): Date {
    const year = date.getUTCFullYear();
    const month = date.getUTCMonth() + months;
    const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    return new Date(
        Date.UTC(
        year,
        month,
        Math.min(date.getUTCDate(), lastDay),
        date.getUTCHours(),
        date.getUTCMinutes(),
        date.getUTCSeconds()
        )
    );
}

export function imageAuthorizationExpiry(from: Date, months: number): Date {
    return addMonthsUtc(from, months);
}

// Menor de 18 anos. Sem data de nascimento não dá para saber: trata como menor (lado mais seguro).
export function requiresImageAuthorization(birthDate: Date | null, now: Date): boolean {
    if (!birthDate) return true;
    const today = new Date(now.getTime() + BRAZIL_OFFSET_MINUTES * 60_000);
    let age = today.getUTCFullYear() - birthDate.getUTCFullYear();
    const beforeBirthday =
        today.getUTCMonth() < birthDate.getUTCMonth() ||
        (today.getUTCMonth() === birthDate.getUTCMonth() && today.getUTCDate() < birthDate.getUTCDate());
    if (beforeBirthday) age--;
    return age < 18;
}

export function isImageAuthorizationValid(auth: ImageAuthorization, now: Date): boolean {
    return auth.authorizedAt !== null && auth.expiresAt !== null && auth.expiresAt.getTime() > now.getTime();
}

// Devolve a mensagem de erro, ou null se a foto pode ser usada.
export function checkPhotoAllowed(
    birthDate: Date | null,
    auth: ImageAuthorization,
    now: Date
): string | null {
    if (!requiresImageAuthorization(birthDate, now)) return null;
    if (auth.authorizedAt === null) {
        return "Menor de idade: registre a autorização de uso de imagem do responsável antes de usar a foto.";
    }
    if (!isImageAuthorizationValid(auth, now)) {
        return "A autorização de uso de imagem venceu. Registre uma nova autorização do responsável.";
    }
    return null;
}

export function validateImageAuthorizationInput(input: { authorizedBy: string; months: number }): string | null {
    if (!input.authorizedBy.trim()) return "Informe o nome do responsável que autorizou.";
    if (!Number.isInteger(input.months) || input.months < 1 || input.months > IMAGE_AUTHORIZATION_MAX_MONTHS) {
        return `O prazo da autorização deve ficar entre 1 e ${IMAGE_AUTHORIZATION_MAX_MONTHS} meses.`;
    }
    return null;
}