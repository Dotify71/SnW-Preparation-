"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { FileIcon, CheckCircle2, AlertCircle, Loader2, Download } from 'lucide-react';
import { cn } from '@/lib/utils'; // Assuming you have a utils file

interface ConversionJob {
    id: string;
    originalName: string;
    targetFormat: string;
    status: 'pending' | 'processing' | 'completed' | 'failed';
    progress: number;
    outputFile?: string;
    error?: string;
}

interface ConversionItemProps {
    job: ConversionJob;
}

export function ConversionItem({ job }: ConversionItemProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="group relative overflow-hidden rounded-xl border bg-card p-4 transition-all hover:shadow-md"
        >
            <div className="flex items-center gap-4">
                <div className={cn(
                    "flex h-12 w-12 items-center justify-center rounded-lg border bg-muted/50",
                    job.status === 'completed' && "bg-green-500/10 border-green-500/20 text-green-500",
                    job.status === 'failed' && "bg-red-500/10 border-red-500/20 text-red-500",
                    job.status === 'processing' && "bg-blue-500/10 border-blue-500/20 text-blue-500"
                )}>
                    <FileIcon className="h-6 w-6" />
                </div>

                <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                        <h4 className="font-medium truncate pr-4">{job.originalName}</h4>
                        <span className="text-xs font-mono text-muted-foreground bg-muted px-2 py-0.5 rounded">
                            → {job.targetFormat.toUpperCase()}
                        </span>
                    </div>

                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>
                            {job.status === 'pending' && "Queued..."}
                            {job.status === 'processing' && `Converting... ${job.progress}%`}
                            {job.status === 'completed' && "Conversion complete"}
                            {job.status === 'failed' && "Conversion failed"}
                        </span>
                    </div>

                    {(job.status === 'processing' || job.status === 'pending') && (
                        <div className="h-1.5 w-full bg-muted mt-2 rounded-full overflow-hidden">
                            <motion.div
                                className="h-full bg-blue-500"
                                initial={{ width: 0 }}
                                animate={{ width: `${job.progress}%` }}
                                transition={{ type: "spring", stiffness: 50 }}
                            />
                        </div>
                    )}
                </div>

                <div className="flex items-center gap-2">
                    {job.status === 'processing' && <Loader2 className="h-5 w-5 animate-spin text-blue-500" />}
                    {job.status === 'completed' && (
                        <motion.a
                            href={`/downloads/${job.outputFile}`}
                            download
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            className="flex items-center justify-center h-10 w-10 index-10 rounded-full bg-green-500 text-white shadow-lg shadow-green-500/20 hover:bg-green-600"
                        >
                            <Download className="h-5 w-5" />
                        </motion.a>
                    )}
                    {job.status === 'failed' && <AlertCircle className="h-5 w-5 text-red-500" />}
                </div>
            </div>
        </motion.div>
    );
}
