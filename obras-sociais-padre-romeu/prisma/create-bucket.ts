import { S3Client, CreateBucketCommand } from "@aws-sdk/client-s3";

async function main(): Promise<void> {
    const { S3_ENDPOINT, S3_ACCESS_KEY, S3_SECRET_KEY, S3_BUCKET, S3_REGION } = process.env;
    if (!S3_ENDPOINT || !S3_ACCESS_KEY || !S3_SECRET_KEY || !S3_BUCKET) {
        throw new Error("Defina S3_ENDPOINT, S3_ACCESS_KEY, S3_SECRET_KEY e S3_BUCKET no .env.");
    }

    const client = new S3Client({
        region: S3_REGION ?? "us-east-1",
        endpoint: S3_ENDPOINT,
        forcePathStyle: true,
        credentials: { accessKeyId: S3_ACCESS_KEY, secretAccessKey: S3_SECRET_KEY },
    });

    try {
        await client.send(new CreateBucketCommand({ Bucket: S3_BUCKET }));
        console.log(`Bucket "${S3_BUCKET}" criado.`);
    } catch (error) {
        const name = error instanceof Error ? error.name : "";
        if (name === "BucketAlreadyOwnedByYou" || name === "BucketAlreadyExists") {
            console.log(`Bucket "${S3_BUCKET}" já existe.`);
            return;
        }
        throw error;
    }
}

main().catch((error) => {
    console.error("Erro:", error instanceof Error ? error.message : error);
    process.exitCode = 1;
});