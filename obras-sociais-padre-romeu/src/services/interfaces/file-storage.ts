export interface IFileStorage {
    put(key: string, body: Uint8Array, contentType: string): Promise<void>;
    delete(key: string): Promise<void>;
    // Link temporário de leitura (o bucket é privado).
    getSignedUrl(key: string, expiresInSeconds: number): Promise<string>;
}