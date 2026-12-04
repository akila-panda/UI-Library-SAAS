"use client";

import { FileUpload } from "./index";

/** Stand-in for a real request: reports progress every 250 ms. */
async function simulateUpload(files: File[], onProgress: (file: File, percent: number) => void) {
  await Promise.all(
    files.map(
      (file) =>
        new Promise<void>((resolve) => {
          let pct = 0;
          const timer = setInterval(() => {
            pct = Math.min(100, pct + 20);
            onProgress(file, pct);
            if (pct === 100) {
              clearInterval(timer);
              resolve();
            }
          }, 250);
        }),
    ),
  );
}

export default function FileUploadDemo() {
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-10 p-8">
      <FileUpload accept="image/*,.pdf" maxSize={5 * 1024 * 1024} maxFiles={4} onUpload={simulateUpload} />
      <div className="flex flex-wrap items-start justify-center gap-12">
        <FileUpload variant="button" accept=".csv" multiple={false} maxSize={2 * 1024 * 1024} onUpload={simulateUpload} className="w-auto" />
        <FileUpload variant="avatar" maxSize={2 * 1024 * 1024} hint="PNG or JPG, up to 2 MB" onUpload={simulateUpload} />
      </div>
    </div>
  );
}
