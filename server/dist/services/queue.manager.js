"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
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
exports.queueManager = void 0;
const events_1 = require("events");
const uuid_1 = require("uuid");
const path_1 = __importDefault(require("path"));
class QueueManager extends events_1.EventEmitter {
    constructor() {
        super();
        this.jobs = new Map();
        this.processing = false;
        this.queue = [];
        this.concurrency = 2;
        this.activeWorkers = 0;
    }
    addJob(filename, originalName, targetFormat) {
        const job = {
            id: (0, uuid_1.v4)(),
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
    getJob(id) {
        return this.jobs.get(id);
    }
    getAllJobs() {
        return Array.from(this.jobs.values()).sort((a, b) => b.createdAt - a.createdAt);
    }
    updateProgress(id, progress) {
        const job = this.jobs.get(id);
        if (job) {
            job.progress = progress;
            if (progress === 100)
                job.status = 'completed';
            this.emit('progress', job);
        }
    }
    failJob(id, error) {
        const job = this.jobs.get(id);
        if (job) {
            job.status = 'failed';
            job.error = error;
            this.emit('failed', job);
            this.activeWorkers--;
            this.processQueue();
        }
    }
    completeJob(id, outputFile) {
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
    processQueue() {
        return __awaiter(this, void 0, void 0, function* () {
            if (this.queue.length === 0 || this.activeWorkers >= this.concurrency)
                return;
            const jobId = this.queue.shift();
            if (!jobId)
                return;
            const job = this.jobs.get(jobId);
            if (!job)
                return;
            this.activeWorkers++;
            job.status = 'processing';
            this.emit('started', job);
            try {
                this.emit('process_job', job);
                const { converterService } = yield Promise.resolve().then(() => __importStar(require('./converter.service')));
                const uploadDir = path_1.default.join(__dirname, '../../..', process.env.UPLOAD_DIR || 'uploads');
                const outputDir = path_1.default.join(__dirname, '../../..', process.env.OUTPUT_DIR || 'outputs');
                const inputPath = path_1.default.join(uploadDir, job.filename);
                // Simulate progress updates for realism if converter doesn't support them
                let progress = 0;
                const progressInterval = setInterval(() => {
                    progress += 10;
                    if (progress > 90)
                        progress = 90;
                    this.updateProgress(job.id, progress);
                }, 200);
                // Perform conversion
                const outputPath = yield converterService.convert(inputPath, outputDir, job.targetFormat);
                clearInterval(progressInterval);
                const relativeOutputPath = path_1.default.relative(path_1.default.join(__dirname, '../../..'), outputPath);
                this.completeJob(job.id, relativeOutputPath);
            }
            catch (error) {
                this.failJob(job.id, error.message);
            }
        });
    }
}
exports.queueManager = new QueueManager();
