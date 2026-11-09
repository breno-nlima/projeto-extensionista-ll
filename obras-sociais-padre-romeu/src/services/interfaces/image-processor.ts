export interface IImageProcessor {
    // Corrige a rotação, redimensiona e remove os metadados (como GPS). Lança erro se a imagem for inválida.
    processPhoto(bytes: Uint8Array): Promise<{ bytes: Uint8Array; contentType: string }>;
}