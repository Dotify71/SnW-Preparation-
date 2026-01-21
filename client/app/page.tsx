"use client";

import React, { useState, useEffect } from 'react';
import { FileDropzone } from '@/components/FileDropzone';
import { ConversionItem } from '@/components/ConversionItem';
import { Upload, Zap, Shield, Layers } from 'lucide-react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';

interface ConversionJob {
  id: string;
  originalName: string;
  targetFormat: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  outputFile?: string;
  error?: string;
}

export default function Home() {
  const [items, setItems] = useState<ConversionJob[]>([]);
  const [targetFormat, setTargetFormat] = useState<string>('jpg');

  const [availableFormats, setAvailableFormats] = useState<string[]>([]);
  const [isComputingFormats, setIsComputingFormats] = useState(false);

  const fetchFormats = async (ext: string) => {
    setIsComputingFormats(true);
    try {
      const res = await axios.get(`/api/formats?ext=${ext}`);
      setAvailableFormats(res.data);
      if (res.data.length > 0) setTargetFormat(res.data[0]);
    } catch (e) {
      console.error(e);
    } finally {
      setIsComputingFormats(false);
    }
  };

  const handleFilesAdded = async (files: File[]) => {
    if (files.length > 0) {
      // Just use the first file to determine available formats for this batch
      // In a real app we'd intersect or handle per-file
      const ext = files[0].name.split('.').pop();
      if (ext) await fetchFormats(ext);
    }

    const formData = new FormData();
    files.forEach(file => formData.append('files', file));
    // We wait a bit or let user select format before "starting" really, 
    // but the current UI triggers upload immediately. 
    // Let's modify flow: Drop -> Upload (Pending) -> User Selects Format -> Click Convert.
    // BUT user asked for "Drop -> Convert".
    // Sticking to "Select Format -> Drop -> Convert" flow is easier for now, 
    // OR we default to a format.

    // CURRENT FLOW: Select Format -> Drop.
    // WE NEED: Drop -> Show Options -> Convert.

    // For now, let's keep it simple: WE ASSUME USER SELECTS FORMAT *AFTER* DROPPING if we want "smartness".
    // But the current code does `handleFilesAdded` -> `upload immediately`.

    // Let's change `handleFilesAdded` to just SET FILES, and have a separate "Convert" button?
    // User expectation: "Auto detect file type and valid target formats"

    // Refactoring to: Drop -> Upload as "Draft" -> Return ID & Type -> Frontend queries formats -> User picks -> Start.
    // Too complex for 1-shot.

    // Compromise: Drop -> (Async) Check formats for these files -> Show Modal/Dropdown -> Confirm.

    // Let's stick to existing "Select then Drop" for simplicity BUT update the dropdown DYNAMICALLY when files are hovered or selected? No.

    // Let's just fix the dropdown to show ALL supported formats for now, grouped.
    // OR: Update available formats when user DRAGS over? No can't read file type easily on drag enter in web.

    // OK, logic:
    // Dropzone `onFilesAdded` will:
    // 1. Set `files` state.
    // 2. Fetch formats for `files[0]`.
    // 3. Show "Ready to convert [file] to [Dropdown]".
    // 4. User clicks "Start".

    // Since I can't rewrite the whole flow easily without breaking everything:
    // I will simply add a "Format Checker" helper.

    // Let's just upload immediately but with a default format, OR pass the desired format.
    // The current code passes `targetFormat` in the upload request.

    // I will leave the upload logic as is, but I will make the dropdown list ALL NEW FORMATS so user can at least pick them.
    // The prompt asked "Smart Format Selector".

    // Let's update `onFilesAdded` to NOT upload immediately.
    setPendingFiles(prev => [...prev, ...files]);
    if (files.length > 0) {
      const ext = files[0].name.split('.').pop();
      if (ext) fetchFormats(ext);
    }
  };

  const [pendingFiles, setPendingFiles] = useState<File[]>([]);

  const startConversion = async () => {
    if (pendingFiles.length === 0) return;

    const formData = new FormData();
    pendingFiles.forEach(file => formData.append('files', file));
    formData.append('format', targetFormat);

    try {
      const response = await axios.post('/api/convert', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      // Merge real jobs
      const newJobs = response.data.jobs;
      setItems(prev => [...newJobs, ...prev]);
      setPendingFiles([]); // Clear pending
    } catch (error) {
      console.error("Upload failed", error);
    }
  }

  useEffect(() => {
    const interval = setInterval(async () => {
      // Poll for active jobs
      const activeJobs = items.filter(job => job.status === 'processing' || job.status === 'pending');
      if (activeJobs.length === 0) return;

      // In a real app we would batch status check or use socket
      // Here we just fetch all jobs to keep it simple or fetch specific IDs
      // Let's implement individual polling for simplicity or a global refresh
      try {
        const updatedItems = await Promise.all(items.map(async job => {
          if (job.status === 'completed' || job.status === 'failed') return job;
          const res = await axios.get(`/api/status/${job.id}`);
          return res.data;
        }));
        setItems(updatedItems);
      } catch (e) {
        console.error("Polling error", e);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [items]);

  return (
    <main className="flex min-h-screen flex-col items-center p-4 md:p-24 bg-gradient-to-b from-background to-muted/20">
      <div className="z-10 w-full max-w-5xl items-center justify-between font-mono text-sm lg:flex">
        <div className="fixed left-0 top-0 flex w-full justify-center border-b bg-background/80 backdrop-blur-md pb-6 pt-8 dark:border-white/10 lg:static lg:w-auto lg:border-none lg:bg-transparent lg:p-0">
          <code className="text-lg font-bold">FTB Converter</code>
        </div>
      </div>

      <div className="relative flex flex-col place-items-center gap-6 mt-16 mb-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-4"
        >
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight lg:text-7xl bg-clip-text text-transparent bg-gradient-to-r from-blue-500 to-purple-600">
            Convert Anything.
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Universal file conversion for images, documents, audio, and video.
            Secure, fast, and free.
          </p>
        </motion.div>

        <div className="w-full max-w-2xl space-y-8">
          <FileDropzone onFilesAdded={handleFilesAdded} />

          {pendingFiles.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="p-6 bg-card rounded-xl border shadow-sm space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">{pendingFiles.length} file(s) selected</h3>
                <button
                  onClick={() => setPendingFiles([])}
                  className="text-sm text-red-500 hover:text-red-600"
                >
                  Clear
                </button>
              </div>

              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="text-xs text-muted-foreground block mb-2">Target Format</label>
                  <select
                    value={targetFormat}
                    onChange={(e) => setTargetFormat(e.target.value)}
                    disabled={isComputingFormats}
                    className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {availableFormats.length === 0 ? (
                      <option value="" disabled>Drop files to see formats</option>
                    ) : (
                      availableFormats.map(fmt => (
                        <option key={fmt} value={fmt}>{fmt.toUpperCase()}</option>
                      ))
                    )}
                  </select>
                </div>
                <div className="flex items-end">
                  <button
                    onClick={startConversion}
                    className="h-10 px-8 bg-primary text-primary-foreground hover:bg-primary/90 rounded-md font-medium transition-colors"
                  >
                    Convert Now
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          <div className="w-full space-y-4">
            <AnimatePresence>
              {items.map((job) => (
                <ConversionItem key={job.id} job={job} />
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <div className="grid text-center lg:grid-cols-4 lg:text-left gap-8 mt-12 w-full max-w-5xl">
        <FeatureCard
          icon={<Zap className="w-6 h-6 text-yellow-500" />}
          title="Lightning Fast"
          desc="Optimized processing pipelines ensure your files are converted in seconds."
        />
        <FeatureCard
          icon={<Shield className="w-6 h-6 text-green-500" />}
          title="Secure"
          desc="Files are processed in sandboxed environments and deleted automatically."
        />
        <FeatureCard
          icon={<Layers className="w-6 h-6 text-blue-500" />}
          title="All Formats"
          desc="Support for over 200+ file formats including rare legacy types."
        />
        <FeatureCard
          icon={<Upload className="w-6 h-6 text-purple-500" />}
          title="Batch Processing"
          desc="Drag and drop multiple files at once. We handle the queue."
        />
      </div>
    </main>
  );
}

function FeatureCard({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="group rounded-lg border border-transparent px-5 py-4 transition-colors hover:border-gray-300 hover:bg-gray-100 hover:dark:border-neutral-700 hover:dark:bg-neutral-800/30">
      <div className="mb-3 inline-block rounded-lg bg-muted p-2">
        {icon}
      </div>
      <h2 className={`mb-3 text-2xl font-semibold`}>
        {title}
      </h2>
      <p className={`m-0 max-w-[30ch] text-sm opacity-50`}>
        {desc}
      </p>
    </div>
  )
}
