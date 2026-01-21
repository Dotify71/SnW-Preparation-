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
exports.ImageConverter = void 0;
const sharp_1 = __importDefault(require("sharp"));
const path_1 = __importDefault(require("path"));
class ImageConverter {
    convert(inputPath, outputPath, options) {
        return __awaiter(this, void 0, void 0, function* () {
            const ext = path_1.default.extname(outputPath).toLowerCase().replace('.', '');
            // Basic mapping, sharp supports most common formats automatically
            // For more complex controls, we can pass options
            yield (0, sharp_1.default)(inputPath)
                .toFormat(ext) // sharp types might be stricter, casting for now or need proper mapping
                .toFile(outputPath);
        });
    }
    supportedFormats() {
        return ['jpg', 'jpeg', 'png', 'webp', 'tiff', 'avif', 'heif', 'gif'];
    }
}
exports.ImageConverter = ImageConverter;
