import { S3FileStorage } from "@/lib/storage/s3-file-storage"

async function main(): Promise<void> {
    const storage = new S3FileStorage();
    const key = "teste/ola.txt";

    await storage.put(key, new TextEncoder().encode("ola"), "text/plain");
    const url = await storage.getSignedUrl(key, 60);

    const response = await fetch(url);
    console.log("Link assinado respondeu:", response.status, "->", await response.text());

    await storage.delete(key);
    console.log("Arquivo de teste apagado.");
}

main().catch((error) => {
    console.error("Erro:", error instanceof Error ? error.message : error);
    process.exitCode = 1;
});