import type { ImageAuthorization } from "@/business-rules/photo.rules";

export interface PhotoSubject {
    photoKey: string | null;
    birthDate: Date | null;
    authorization: ImageAuthorization;
}

export interface IRecipientPhotoRepository {
    // null se o beneficiário não existe.
    getSubject(userId: number): Promise<PhotoSubject | null>;
    setPhotoKey(userId: number, key: string | null): Promise<void>;
    // null apaga a autorização.
    setImageAuthorization(
        userId: number,
        data: { authorizedAt: Date; expiresAt: Date; authorizedBy: string } | null
    ): Promise<void>;
}