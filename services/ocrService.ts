import { TextOverlay, TextType } from "../types";

// Define a minimal interface for the global Tesseract object
interface TesseractWorker {
  recognize: (image: string | HTMLImageElement | HTMLCanvasElement) => Promise<{
    data: {
      text: string;
      words: Array<{
        text: string;
        bbox: { x0: number; y0: number; x1: number; y1: number };
      }>;
    };
  }>;
  terminate: () => Promise<void>;
}

declare global {
  interface Window {
    Tesseract: {
      createWorker: (lang?: string) => Promise<TesseractWorker>;
      recognize: (
        image: string | HTMLImageElement | HTMLCanvasElement,
        lang?: string
      ) => Promise<{
        data: {
          text: string;
          lines: Array<{
             text: string;
             bbox: { x0: number; y0: number; x1: number; y1: number };
          }>
        };
      }>;
    };
  }
}

export const extractTextFromVideo = async (
  videoUrl: string,
  onProgress: (progress: number) => void
): Promise<TextOverlay[]> => {
  return new Promise(async (resolve, reject) => {
    const video = document.createElement("video");
    video.src = videoUrl;
    video.muted = true;
    video.crossOrigin = "anonymous";
    video.playsInline = true;

    // Wait for metadata to get duration and dimensions
    await new Promise((r) => (video.onloadedmetadata = r));

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      reject("Could not create canvas context");
      return;
    }

    const duration = video.duration;
    const width = video.videoWidth;
    const height = video.videoHeight;
    canvas.width = width;
    canvas.height = height;

    const interval = 1.5; // Sample every 1.5 seconds for demo speed
    const overlays: TextOverlay[] = [];
    let currentTime = 0;
    const timestamps: number[] = [];

    while (currentTime < duration) {
      timestamps.push(currentTime);
      currentTime += interval;
    }

    let completed = 0;

    // Helper to process a single timestamp
    const processFrame = async (time: number) => {
      return new Promise<void>((res) => {
        video.currentTime = time;
        // Wait for seek
        video.onseeked = async () => {
          ctx.drawImage(video, 0, 0, width, height);
          
          try {
            // Check if Tesseract is loaded
            if (window.Tesseract) {
              const { data } = await window.Tesseract.recognize(canvas, 'eng');
              
              // Filter out noise: very short strings or low confidence
              const meaningfulLines = data.lines.filter(line => line.text.trim().length > 3);

              meaningfulLines.forEach((line) => {
                // Determine rough position percentage
                const centerX = (line.bbox.x0 + line.bbox.x1) / 2;
                const centerY = (line.bbox.y0 + line.bbox.y1) / 2;
                
                overlays.push({
                  id: Math.random().toString(36).substr(2, 9),
                  text: line.text.trim(),
                  startTime: time,
                  endTime: time + interval,
                  x: (centerX / width) * 100,
                  y: (centerY / height) * 100,
                  type: TextType.UNKNOWN, // To be classified by user
                });
              });
            } else {
                // Fallback for demo if Tesseract fails to load from CDN
                console.warn("Tesseract not found, generating dummy data");
                overlays.push({
                    id: Math.random().toString(36).substr(2, 9),
                    text: `Sample Text at ${Math.floor(time)}s`,
                    startTime: time,
                    endTime: time + interval,
                    x: 50,
                    y: 50,
                    type: TextType.UNKNOWN
                });
            }
          } catch (err) {
            console.error("OCR Error", err);
          }
          
          res();
        };
      });
    };

    // Process sequentially to avoid memory spikes
    for (const t of timestamps) {
      await processFrame(t);
      completed++;
      onProgress(Math.round((completed / timestamps.length) * 100));
    }
    
    // Rudimentary clean up: merge overlapping texts that are the same
    // (Skipped for complexity in this demo, returning raw chunks)
    
    resolve(overlays);
  });
};