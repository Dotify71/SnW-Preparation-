"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const upload_middleware_1 = require("../middleware/upload.middleware");
const queue_manager_1 = require("../services/queue.manager");
const converter_service_1 = require("../services/converter.service");
const router = (0, express_1.Router)();
// Upload and start conversion
router.post('/convert', upload_middleware_1.upload.array('files'), (req, res) => {
    const targetFormat = req.body.format;
    const files = req.files;
    if (!files || files.length === 0) {
        return res.status(400).json({ error: 'No files uploaded' });
    }
    if (!targetFormat) {
        return res.status(400).json({ error: 'Target format not specified' });
    }
    const jobs = files.map(file => {
        return queue_manager_1.queueManager.addJob(file.filename, file.originalname, targetFormat);
    });
    res.json({ message: 'Jobs started', jobs });
});
// Get job status
router.get('/status/:id', (req, res) => {
    const job = queue_manager_1.queueManager.getJob(req.params.id);
    if (!job) {
        return res.status(404).json({ error: 'Job not found' });
    }
    res.json(job);
});
// List all jobs (for history)
router.get('/jobs', (req, res) => {
    res.json(queue_manager_1.queueManager.getAllJobs());
});
// Get available target formats for a given extension
router.get('/formats', (req, res) => {
    const ext = req.query.ext;
    if (!ext)
        return res.json([]);
    try {
        const targets = converter_service_1.converterService.getAvailableTargets(ext);
        res.json(targets);
    }
    catch (e) {
        res.json([]);
    }
});
exports.default = router;
