import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Camera } from './components/Camera';
import { ResultCard } from './components/ResultCard';
import { analyzeImage } from './services/geminiService';
import { CameraHandle, VocabularyData } from './types';

// Optimization: Reduced interval to 800ms for faster feedback loop.
const SCAN_INTERVAL_MS = 800;

const App: React.FC = () => {
  const cameraRef = useRef<CameraHandle>(null);
  const [data, setData] = useState<VocabularyData | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const processingRef = useRef(false); // Ref to track processing status in interval

  const processFrame = useCallback(async () => {
    if (processingRef.current || isPaused || !cameraRef.current) return;

    const frame = cameraRef.current.getSnapshot();
    if (!frame) return;

    try {
      processingRef.current = true;
      setIsProcessing(true);
      
      const result = await analyzeImage(frame);
      
      // Only update if we are still not paused (user might pause while waiting)
      if (!isPaused) {
        setData(result);
      }
    } catch (error) {
      console.error("Scan error:", error);
    } finally {
      processingRef.current = false;
      setIsProcessing(false);
    }
  }, [isPaused]);

  useEffect(() => {
    // Fix: Changed type from NodeJS.Timeout to any to avoid "Namespace 'global.NodeJS' has no exported member 'Timeout'" error.
    let intervalId: any;

    if (!isPaused) {
      intervalId = setInterval(() => {
        processFrame();
      }, SCAN_INTERVAL_MS);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isPaused, processFrame]);

  const togglePause = () => {
    setIsPaused(prev => !prev);
  };

  return (
    <div className="h-full w-full max-w-md mx-auto bg-black relative shadow-2xl overflow-hidden">
      <Camera ref={cameraRef} />
      
      <ResultCard 
        data={data} 
        isProcessing={isProcessing}
        isPaused={isPaused}
        onTogglePause={togglePause}
      />
    </div>
  );
};

export default App;