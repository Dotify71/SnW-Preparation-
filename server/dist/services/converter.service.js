"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.converterService = exports.ConverterService = void 0;
const path_1 = __importDefault(require("path"));
const image_converter_1 = require("./converters/image.converter");
const video_audio_converter_1 = require("./converters/video_audio.converter");
const document_converter_1 = require("./converters/document.converter");
class ConverterService {
    constructor() {
        this.converters = new Map();
        this.register('image', new image_converter_1.ImageConverter());
        this.register('video_audio', new video_audio_converter_1.VideoAudioConverter());
        this.register('document', new document_converter_1.DocumentConverter());
    }
    register(type, converter) {
        this.converters.set(type, converter);
    }
    getAvailableTargets(sourceExt) {
        sourceExt = sourceExt.toLowerCase().replace('.', '');
        // Define mappings based on user request images
        const imageFormats = ['jpg', 'png', 'webp', 'heic', 'bmp', 'tiff', 'svg', 'gif'];
        const videoFormats = ['mp4', 'mkv', 'avi', 'mov', 'webm', 'flv'];
        const audioFormats = ['mp3', 'wav', 'aac', 'flac', 'ogg', 'm4a'];
        const docFormats = ['txt', 'md', 'html', 'pdf', 'docx', 'doc'];
        if (imageFormats.includes(sourceExt)) {
            // SVG special case
            if (sourceExt === 'svg')
                return ['png', 'jpg', 'webp'];
            return ['jpg', 'png', 'webp', 'bmp', 'tiff', 'gif'];
        }
        if (videoFormats.includes(sourceExt)) {
            return ['mp4', 'mkv', 'avi', 'mov', 'webm', 'gif', 'mp3', 'wav']; // Video -> Video/Audio/GIF
        }
        if (audioFormats.includes(sourceExt)) {
            return ['mp3', 'wav', 'aac', 'flac', 'ogg'];
        }
        if (docFormats.includes(sourceExt)) {
            if (sourceExt === 'txt')
                return ['md', 'html', 'pdf'];
            if (sourceExt === 'md')
                return ['html', 'pdf'];
            if (sourceExt === 'html')
                return ['pdf'];
            if (sourceExt === 'docx')
                return ['pdf', 'txt', 'html'];
            if (sourceExt === 'pdf')
                return ['docx', 'txt', 'jpg', 'png'];
        }
        return [];
    }
    convert(inputPath, outputDir, targetFormat) {
        return __awaiter(this, void 0, void 0, function* () {
            const originalExt = path_1.default.extname(inputPath).toLowerCase().replace('.', '');
            const filename = path_1.default.basename(inputPath, path_1.default.extname(inputPath));
            const outputPath = path_1.default.join(outputDir, `${filename}.${targetFormat}`);
            let converter = this.getConverterFor(originalExt, targetFormat);
            if (!converter) {
                throw new Error(`No converter found for ${originalExt} to ${targetFormat}`);
            }
            try {
                // Document converter needs target format in convert call
                if (converter instanceof document_converter_1.DocumentConverter) {
                    yield converter.convert(inputPath, outputPath, targetFormat);
                }
                else {
                    yield converter.convert(inputPath, outputPath);
                }
                return outputPath;
            }
            catch (e) {
                throw new Error(`Conversion failed: ${e.message}`);
            }
        });
    }
    getConverterFor(sourceExt, targetExt) {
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
exports.ConverterService = ConverterService;
exports.converterService = new ConverterService();
