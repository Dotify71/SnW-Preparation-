"use client";

import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, File, FileType } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface FileDropzoneProps {
    onFilesAdded: (files: File[]) => void;
    disabled?: boolean;
}

export function FileDropzone({ onFilesAdded, disabled }: FileDropzoneProps) {
    const onDrop = useCallback((acceptedFiles: File[]) => {
        if (acceptedFiles.length > 0) {
            onFilesAdded(acceptedFiles);
        }
    }, [onFilesAdded]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        disabled,
        noClick: false,
        noKeyboard: false
    });

    return (
        <motion.div
            {...(getRootProps() as any)}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            className={cn(
                "cursor-pointer w-full rounded-3xl border-2 border-dashed transition-all duration-300 ease-in-out p-12 text-center",
                isDragActive
                    ? "border-primary bg-primary/10"
                    : "border-border hover:border-primary/50 hover:bg-muted/50",
                disabled && "opacity-50 cursor-not-allowed"
            )}
        >
            <input {...getInputProps()} />
            <div className="flex flex-col items-center justify-center gap-4">
                <div className={cn(
                    "p-4 rounded-full bg-background shadow-sm ring-1 ring-border transition-all duration-300",
                    isDragActive ? "bg-primary text-primary-foreground" : ""
                )}>
                    {isDragActive ? <File className="w-8 h-8" /> : <Upload className="w-8 h-8 text-primary" />}
                </div>
                <div className="space-y-1">
                    <h3 className="text-lg font-semibold tracking-tight">
                        {isDragActive ? "Drop files here" : "Drag & drop files here"}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                        or click to select documents, images, audio, video...
                    </p>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground mt-2">
                    <span className="bg-muted px-2 py-1 rounded">MP4</span>
                    <span className="bg-muted px-2 py-1 rounded">PDF</span>
                    <span className="bg-muted px-2 py-1 rounded">JPG</span>
                    <span className="bg-muted px-2 py-1 rounded">DOCX</span>
                </div>
            </div>
        </motion.div>
    );
}
