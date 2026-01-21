import { Router } from 'express';
import { upload } from '../middleware/upload.middleware';
import { queueManager } from '../services/queue.manager';
import { converterService } from '../services/converter.service';
import path from 'path';

const router = Router();

// Upload and start conversion
router.post('/convert', upload.array('files'), (req, res) => {
    const targetFormat = req.body.format;
    const files = req.files as Express.Multer.File[];

    if (!files || files.length === 0) {
        return res.status(400).json({ error: 'No files uploaded' });
    }

    if (!targetFormat) {
        return res.status(400).json({ error: 'Target format not specified' });
    }

    const jobs = files.map(file => {
        return queueManager.addJob(file.filename, file.originalname, targetFormat);
    });

    res.json({ message: 'Jobs started', jobs });
});

// Get job status
router.get('/status/:id', (req, res) => {
    const job = queueManager.getJob(req.params.id);
    if (!job) {
        return res.status(404).json({ error: 'Job not found' });
    }
    res.json(job);
});

// List all jobs (for history)
router.get('/jobs', (req, res) => {
    res.json(queueManager.getAllJobs());
});

// Get available target formats for a given extension
router.get('/formats', (req, res) => {
    const ext = req.query.ext as string;
    if (!ext) return res.json([]);

    try {
        const targets = converterService.getAvailableTargets(ext);
        res.json(targets);
    } catch (e) {
        res.json([]);
    }
});

export default router;
