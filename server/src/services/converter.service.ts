import path from 'path';
import { ImageConverter } from './converters/image.converter';
import { VideoAudioConverter } from './converters/video_audio.converter';
import { DocumentConverter } from './converters/document.converter';

export class ConverterService {
    private converters: Map<string, any> = new Map();

    constructor() {
        this.register('image', new ImageConverter());
        this.register('video_audio', new VideoAudioConverter());
        this.register('document', new DocumentConverter());
    }

    register(type: string, converter: any) {
        this.converters.set(type, converter);
    }

    getAvailableTargets(sourceExt: string): string[] {
        sourceExt = sourceExt.toLowerCase().replace('.', '');

        // Define mappings based on user request images
        const imageFormats = ['jpg', 'png', 'webp', 'heic', 'bmp', 'tiff', 'svg', 'gif'];
        const videoFormats = ['mp4', 'mkv', 'avi', 'mov', 'webm', 'flv'];
        const audioFormats = ['mp3', 'wav', 'aac', 'flac', 'ogg', 'm4a'];
        const docFormats = ['txt', 'md', 'html', 'pdf', 'docx', 'doc'];

        if (imageFormats.includes(sourceExt)) {
            // SVG special case
            if (sourceExt === 'svg') return ['png', 'jpg', 'webp'];
            return ['jpg', 'png', 'webp', 'bmp', 'tiff', 'gif'];
        }

        if (videoFormats.includes(sourceExt)) {
            return ['mp4', 'mkv', 'avi', 'mov', 'webm', 'gif', 'mp3', 'wav']; // Video -> Video/Audio/GIF
        }

        if (audioFormats.includes(sourceExt)) {
            return ['mp3', 'wav', 'aac', 'flac', 'ogg'];
        }

        if (docFormats.includes(sourceExt)) {
            if (sourceExt === 'txt') return ['md', 'html', 'pdf'];
            if (sourceExt === 'md') return ['html', 'pdf'];
            if (sourceExt === 'html') return ['pdf'];
            if (sourceExt === 'docx') return ['pdf', 'txt', 'html'];
            if (sourceExt === 'pdf') return ['docx', 'txt', 'jpg', 'png'];
        }

        return [];
    }

    async convert(inputPath: string, outputDir: string, targetFormat: string): Promise<string> {
        const originalExt = path.extname(inputPath).toLowerCase().replace('.', '');
        const filename = path.basename(inputPath, path.extname(inputPath));
        const outputPath = path.join(outputDir, `${filename}.${targetFormat}`);

        let converter = this.getConverterFor(originalExt, targetFormat);

        if (!converter) {
            throw new Error(`No converter found for ${originalExt} to ${targetFormat}`);
        }

        try {
            // Document converter needs target format in convert call
            if (converter instanceof DocumentConverter) {
                await converter.convert(inputPath, outputPath, targetFormat);
            } else {
                await converter.convert(inputPath, outputPath);
            }
            return outputPath;
        } catch (e: any) {
            throw new Error(`Conversion failed: ${e.message}`);
        }
    }

    private getConverterFor(sourceExt: string, targetExt: string): any {
        const imageFormats = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'tiff', 'avif', 'heif', 'bmp', 'svg'];
        const videoFormats = ['mp4', 'mkv', 'avi', 'mov', 'webm', 'flv'];
        const audioFormats = ['mp3', 'wav', 'aac', 'flac', 'ogg', 'm4a', 'wma'];
        const docFormats = ['txt', 'md', 'html', 'pdf', 'docx', 'doc'];

        if (imageFormats.includes(sourceExt) && imageFormats.includes(targetExt)) {
            return this.converters.get('image');
        }

        if ((videoFormats.includes(sourceExt) || audioFormats.includes(sourceExt)) &&
            (videoFormats.includes(targetExt) || audioFormats.includes(targetExt))) {
            return this.converters.get('video_audio');
        }

        // Video to GIF is special
        if (videoFormats.includes(sourceExt) && targetExt === 'gif') {
            return this.converters.get('video_audio'); // ffmpeg handles this
        }

        if (docFormats.includes(sourceExt) && (docFormats.includes(targetExt) || imageFormats.includes(targetExt))) {
            return this.converters.get('document');
        }

        return null;
    }
}

export const converterService = new ConverterService();
