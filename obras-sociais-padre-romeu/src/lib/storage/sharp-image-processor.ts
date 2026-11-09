import sharp from "sharp";
import type { IImageProcessor } from "@/services/interfaces/image-processor";

export class SharpImageProcessor implements IImageProcessor {
    async processPhoto(bytes: Uint8Array): Promise<{ bytes: Uint8Array; contentType: string }> {
        const output = await sharp(Buffer.from(bytes), { failOn: "error" })
            .rotate() // aplica a orientação do celular; os metadados (EXIF/GPS) não são mantidos
            .resize({ width: 800, height: 800, fit: "inside", withoutEnlargement: true })
            .webp({ quality: 80 })
            .toBuffer();
        return { bytes: output, contentType: "image/webp" };
    }
}