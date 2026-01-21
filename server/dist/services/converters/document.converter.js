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
exports.DocumentConverter = void 0;
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const marked_1 = require("marked");
const puppeteer_1 = __importDefault(require("puppeteer"));
class DocumentConverter {
    convert(inputPath, outputPath, targetFormat) {
        return __awaiter(this, void 0, void 0, function* () {
            const ext = path_1.default.extname(inputPath).toLowerCase().replace('.', '');
            // Markdown -> PDF/HTML
            if (ext === 'md') {
                const content = fs_1.default.readFileSync(inputPath, 'utf8');
                const html = yield marked_1.marked.parse(content);
                if (targetFormat === 'html') {
                    fs_1.default.writeFileSync(outputPath, html);
                    return;
                }
                if (targetFormat === 'pdf') {
                    yield this.htmlToPdf(html, outputPath);
                    return;
                }
            }
            // HTML -> PDF
            if (ext === 'html') {
                const html = fs_1.default.readFileSync(inputPath, 'utf8');
                if (targetFormat === 'pdf') {
                    yield this.htmlToPdf(html, outputPath);
                    return;
                }
            }
            // Fallback or todo for DOCX
            throw new Error(`Conversion from ${ext} to ${targetFormat} not yet fully implemented or requires LibreOffice.`);
        });
    }
    htmlToPdf(html, outputPath) {
        return __awaiter(this, void 0, void 0, function* () {
            const browser = yield puppeteer_1.default.launch({
                headless: true,
                args: ['--no-sandbox', '--disable-setuid-sandbox']
            });
            const page = yield browser.newPage();
            yield page.setContent(html, { waitUntil: 'networkidle0' });
            yield page.pdf({ path: outputPath, format: 'A4' });
            yield browser.close();
        });
    }
    supportedFormats() {
        return ['md', 'html', 'pdf']; // Only listing strict support for now
    }
}
exports.DocumentConverter = DocumentConverter;
