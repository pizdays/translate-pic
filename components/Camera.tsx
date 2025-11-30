import React, { useEffect, useRef, useState, useCallback, useImperativeHandle, forwardRef } from 'react';
import { CameraHandle } from '../types';
import { ZapOff } from 'lucide-react';

interface CameraProps {
  onReady?: () => void;
}

export const Camera = forwardRef<CameraHandle, CameraProps>(({ onReady }, ref) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState<string | null>(null);

  const startCamera = useCallback(async () => {
    try {
      const constraints = {
        video: {
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play();
          if (onReady) onReady();
        };
      }
      setError(null);
    } catch (err) {
      console.error("Error accessing camera:", err);
      setError("Unable to access camera.");
    }
  }, [onReady]);

  useEffect(() => {
    startCamera();
    return () => {
      // Cleanup stream if component unmounts
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [startCamera]);

  useImperativeHandle(ref, () => ({
    getSnapshot: () => {
      if (videoRef.current && canvasRef.current) {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        
        if (video.videoWidth === 0 || video.videoHeight === 0) return null;

        // Optimization: Reduced to 256px (Thumbnail size) for maximum speed.
        // This is sufficient for object recognition and drastically reduces latency.
        canvas.width = 256; 
        canvas.height = (256 * video.videoHeight) / video.videoWidth;
        
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          // Optimization: Low quality JPEG (0.3) for smallest possible payload
          const dataUrl = canvas.toDataURL('image/jpeg', 0.3);
          return dataUrl.split(',')[1];
        }
      }
      return null;
    }
  }));

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-slate-900 text-white p-6 text-center">
        <ZapOff className="w-12 h-12 mb-4 text-red-400" />
        <p>{error}</p>
        <button onClick={startCamera} className="mt-4 text-indigo-400 underline">Retry</button>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full bg-black overflow-hidden">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="absolute inset-0 w-full h-full object-cover"
      />
      <canvas ref={canvasRef} className="hidden" />
      
      {/* Target Reticle */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
        <div className="w-48 h-48 border border-white/30 rounded-lg relative">
            <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-white rounded-tl-lg"></div>
            <div className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-white rounded-tr-lg"></div>
            <div className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-white rounded-bl-lg"></div>
            <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-white rounded-br-lg"></div>
            <div className="absolute top-1/2 left-1/2 w-2 h-2 bg-white/50 rounded-full transform -translate-x-1/2 -translate-y-1/2"></div>
        </div>
      </div>
    </div>
  );
});