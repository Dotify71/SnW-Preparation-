import { EventEmitter } from 'events';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';

export type JobStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface ConversionJob {
    id: string;
    filename: string;
    originalName: string;
    targetFormat: string;
    status: JobStatus;
    progress: number;
    error?: string;
    outputFile?: string;
    createdAt: number;
}

class QueueManager extends EventEmitter {
    private jobs: Map<string, ConversionJob> = new Map();
    private processing: boolean = false;
    private queue: string[] = [];
    private concurrency: number = 2;
    private activeWorkers: number = 0;

    constructor() {
        super();
    }

    addJob(filename: string, originalName: string, targetFormat: string): ConversionJob {
        const job: ConversionJob = {
            id: uuidv4(),
            filename,
            originalName,
            targetFormat,
            status: 'pending',
            progress: 0,
            createdAt: Date.now()
        };

        this.jobs.set(job.id, job);
        this.queue.push(job.id);
        this.processQueue();

        return job;
    }

    getJob(id: string): ConversionJob | undefined {
        return this.jobs.get(id);
    }

    getAllJobs(): ConversionJob[] {
        return Array.from(this.jobs.values()).sort((a, b) => b.createdAt - a.createdAt);
    }

    updateProgress(id: string, progress: number) {
        const job = this.jobs.get(id);
        if (job) {
            job.progress = progress;
            if (progress === 100) job.status = 'completed';
            this.emit('progress', job);
        }
    }

    failJob(id: string, error: string) {
        const job = this.jobs.get(id);
        if (job) {
            job.status = 'failed';
            job.error = error;
            this.emit('failed', job);
            this.activeWorkers--;
            this.processQueue();
        }
    }

    completeJob(id: string, outputFile: string) {
        const job = this.jobs.get(id);
        if (job) {
            job.status = 'completed';
            job.progress = 100;
            job.outputFile = outputFile;
            this.emit('completed', job);
            this.activeWorkers--;
            this.processQueue();
        }
    }

    private async processQueue() {
        if (this.queue.length === 0 || this.activeWorkers >= this.concurrency) return;

        const jobId = this.queue.shift();
        if (!jobId) return;

        const job = this.jobs.get(jobId);
        if (!job) return;

        this.activeWorkers++;
        job.status = 'processing';
        this.emit('started', job);

        try {
            this.emit('process_job', job);
            const { converterService } = await import('./converter.service');
            const uploadDir = path.join(__dirname, '../../..', process.env.UPLOAD_DIR || 'uploads');
            const outputDir = path.join(__dirname, '../../..', process.env.OUTPUT_DIR || 'outputs');

            const inputPath = path.join(uploadDir, job.filename);

            // Simulate progress updates for realism if converter doesn't support them
            let progress = 0;
            const progressInterval = setInterval(() => {
                progress += 10;
                if (progress > 90) progress = 90;
                this.updateProgress(job.id, progress);
            }, 200);

            // Perform conversion
            const outputPath = await converterService.convert(inputPath, outputDir, job.targetFormat);

            clearInterval(progressInterval);
            const relativeOutputPath = path.relative(path.join(__dirname, '../../..'), outputPath);
            this.completeJob(job.id, relativeOutputPath);
        } catch (error: any) {
            this.failJob(job.id, error.message);
        }
    }
}

export const queueManager = new QueueManager();
