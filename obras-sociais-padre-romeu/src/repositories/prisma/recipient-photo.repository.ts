import { prismaPostgres } from "@/lib/prisma.postgres";
import { DbClient } from "@/lib/db-client";
import type {
    IRecipientPhotoRepository,
    PhotoSubject,
} from "@/repositories/interfaces/recipient-photo.repository.interface";

export class RecipientPhotoRepository implements IRecipientPhotoRepository {
    constructor(private readonly db: DbClient = prismaPostgres) {}

    async getSubject(userId: number): Promise<PhotoSubject | null> {
        const raw = await this.db.recipient.findUnique({
        where: { userId },
        select: {
            photoKey: true,
            imageAuthorizedAt: true,
            imageAuthorizationExpiresAt: true,
            imageAuthorizedBy: true,
            user: { select: { birthDate: true } },
        },
        });
        if (!raw) return null;
        return {
        photoKey: raw.photoKey,
        birthDate: raw.user.birthDate,
        authorization: {
            authorizedAt: raw.imageAuthorizedAt,
            expiresAt: raw.imageAuthorizationExpiresAt,
            authorizedBy: raw.imageAuthorizedBy,
        },
        };
    }

    async setPhotoKey(userId: number, key: string | null): Promise<void> {
        await this.db.recipient.update({ where: { userId }, data: { photoKey: key } });
    }

    async setImageAuthorization(
        userId: number,
        data: { authorizedAt: Date; expiresAt: Date; authorizedBy: string } | null
    ): Promise<void> {
        await this.db.recipient.update({
        where: { userId },
        data: {
            imageAuthorizedAt: data?.authorizedAt ?? null,
            imageAuthorizationExpiresAt: data?.expiresAt ?? null,
            imageAuthorizedBy: data?.authorizedBy ?? null,
        },
        });
    }
}