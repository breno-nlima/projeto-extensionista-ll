import { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import type { IFileStorage } from "@/services/interfaces/file-storage";

// Funciona com MinIO (e com qualquer S3 compatível).
export class S3FileStorage implements IFileStorage {
    private readonly client: S3Client;
    private readonly signer: S3Client;
    private readonly bucket: string;

    constructor(env: NodeJS.ProcessEnv = process.env) {
        const endpoint = env.S3_ENDPOINT;
        const accessKeyId = env.S3_ACCESS_KEY;
        const secretAccessKey = env.S3_SECRET_KEY;
        const bucket = env.S3_BUCKET;
        if (!endpoint || !accessKeyId || !secretAccessKey || !bucket) {
            throw new Error("Defina S3_ENDPOINT, S3_ACCESS_KEY, S3_SECRET_KEY e S3_BUCKET.");
        }

        const base = {
            region: env.S3_REGION ?? "us-east-1",
            forcePathStyle: true, // exigido pelo MinIO
            credentials: { accessKeyId, secretAccessKey },
        };
        this.bucket = bucket;
        this.client = new S3Client({ ...base, endpoint });
        // O link assinado precisa apontar para um endereço que o navegador alcança.
        this.signer = new S3Client({ ...base, endpoint: env.S3_PUBLIC_ENDPOINT ?? endpoint });
    }

    async put(key: string, body: Uint8Array, contentType: string): Promise<void> {
        await this.client.send(
            new PutObjectCommand({
                Bucket: this.bucket,
                Key: key,
                Body: body,
                ContentType: contentType,
                CacheControl: "private, no-store",
            })
        );
    }

    async delete(key: string): Promise<void> {
        await this.client.send(new DeleteObjectCommand({ Bucket: this.bucket, Key: key }));
    }

    async getSignedUrl(key: string, expiresInSeconds: number): Promise<string> {
        return getSignedUrl(this.signer, new GetObjectCommand({ Bucket: this.bucket, Key: key }), {
            expiresIn: expiresInSeconds,
        });
    }
}