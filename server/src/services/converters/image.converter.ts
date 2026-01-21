import sharp from 'sharp';
import path from 'path';
import fs from 'fs';

export interface Converter {
    convert(inputPath: string, outputPath: string, options?: any): Promise<void>;
    supportedFormats(): string[];
}

export class ImageConverter implements Converter {
    async convert(inputPath: string, outputPath: string, options?: any): Promise<void> {
        const ext = path.extname(outputPath).toLowerCase().replace('.', '');

        // Basic mapping, sharp supports most common formats automatically
        // For more complex controls, we can pass options
        await sharp(inputPath)
            .toFormat(ext as any) // sharp types might be stricter, casting for now or need proper mapping
            .toFile(outputPath);
    }

    supportedFormats(): string[] {
        return ['jpg', 'jpeg', 'png', 'webp', 'tiff', 'avif', 'heif', 'gif'];
    }
}
