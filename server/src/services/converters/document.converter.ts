import path from 'path';
import fs from 'fs';
import { marked } from 'marked';
import puppeteer from 'puppeteer';

export class DocumentConverter {
    async convert(inputPath: string, outputPath: string, targetFormat: string): Promise<void> {
        const ext = path.extname(inputPath).toLowerCase().replace('.', '');

        // Markdown -> PDF/HTML
        if (ext === 'md') {
            const content = fs.readFileSync(inputPath, 'utf8');
            const html = await marked.parse(content);

            if (targetFormat === 'html') {
                fs.writeFileSync(outputPath, html);
                return;
            }

            if (targetFormat === 'pdf') {
                await this.htmlToPdf(html, outputPath);
                return;
            }
        }

        // HTML -> PDF
        if (ext === 'html') {
            const html = fs.readFileSync(inputPath, 'utf8');
            if (targetFormat === 'pdf') {
                await this.htmlToPdf(html, outputPath);
                return;
            }
        }

        // Fallback or todo for DOCX
        throw new Error(`Conversion from ${ext} to ${targetFormat} not yet fully implemented or requires LibreOffice.`);
    }

    private async htmlToPdf(html: string, outputPath: string) {
        const browser = await puppeteer.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
        const page = await browser.newPage();
        await page.setContent(html, { waitUntil: 'networkidle0' });
        await page.pdf({ path: outputPath, format: 'A4' });
        await browser.close();
    }

    supportedFormats(): string[] {
        return ['md', 'html', 'pdf']; // Only listing strict support for now
    }
}
