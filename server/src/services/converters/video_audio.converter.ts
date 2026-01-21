import ffmpeg from 'fluent-ffmpeg';
// @ts-ignore
import ffmpegStatic from 'ffmpeg-static';
import path from 'path';
import fs from 'fs';

// Set ffmpeg path
if (ffmpegStatic) {
    ffmpeg.setFfmpegPath(ffmpegStatic);
}

export class VideoAudioConverter {
    async convert(inputPath: string, outputPath: string, options?: any): Promise<void> {
        return new Promise((resolve, reject) => {
            ffmpeg(inputPath)
                .output(outputPath)
                .on('end', () => resolve())
                .on('error', (err) => reject(err))
                .run();
        });
    }

    supportedFormats(): string[] {
        return [
            'mp4', 'mkv', 'avi', 'mov', 'webm', 'flv', // Video
            'mp3', 'wav', 'aac', 'flac', 'ogg', 'm4a', 'wma' // Audio
        ];
    }
}
