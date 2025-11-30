import React, { useState } from 'react';
import { Volume2, Loader2, Pause, Play, Clock, History, CalendarClock } from 'lucide-react';
import { VocabularyData } from '../types';

interface ResultCardProps {
  data: VocabularyData | null;
  isProcessing: boolean;
  isPaused: boolean;
  onTogglePause: () => void;
}

export const ResultCard: React.FC<ResultCardProps> = ({ data, isProcessing, isPaused, onTogglePause }) => {
  const [playing, setPlaying] = useState<string | null>(null);

  const speak = (text: string, id: string) => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 0.9;
      utterance.onstart = () => setPlaying(id);
      utterance.onend = () => setPlaying(null);
      window.speechSynthesis.speak(utterance);
    }
  };

  if (!data && isProcessing) {
    return (
      <div className="absolute bottom-0 left-0 right-0 p-6 pb-12 bg-gradient-to-t from-black/90 to-transparent flex flex-col items-center justify-end min-h-[300px]">
        <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md px-6 py-3 rounded-full border border-white/20">
            <Loader2 className="w-5 h-5 text-indigo-400 animate-spin" />
            <span className="text-white font-medium">Scanning object...</span>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const tenseConfig = {
    past: { icon: History, color: 'text-amber-600', bg: 'bg-amber-100', label: 'Past (อดีต)' },
    present: { icon: Clock, color: 'text-emerald-600', bg: 'bg-emerald-100', label: 'Present (ปัจจุบัน)' },
    future: { icon: CalendarClock, color: 'text-blue-600', bg: 'bg-blue-100', label: 'Future (อนาคต)' },
  };

  return (
    <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-[2rem] shadow-2xl overflow-hidden transition-all duration-300 max-h-[70vh] flex flex-col">
      {/* Header / Main Word */}
      <div className="p-6 pb-4 bg-slate-50 border-b border-slate-100 flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
             <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 text-[10px] font-bold uppercase tracking-wider rounded-md">
                {data.partOfSpeech}
              </span>
              <span className="text-slate-400 font-mono text-sm">/{data.phonetic}/</span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-800 leading-tight">{data.word}</h1>
          <p className="text-xl text-indigo-600 font-bold">{data.thaiTranslation}</p>
        </div>

        <div className="flex gap-2">
            <button 
                onClick={() => speak(data.word, 'main')}
                className="w-12 h-12 bg-indigo-600 rounded-full flex items-center justify-center text-white shadow-lg shadow-indigo-200 active:scale-95 transition-transform"
            >
                <Volume2 className={`w-6 h-6 ${playing === 'main' ? 'animate-pulse' : ''}`} />
            </button>
            <button 
                onClick={onTogglePause}
                className={`w-12 h-12 rounded-full flex items-center justify-center shadow-md active:scale-95 transition-all ${
                    isPaused ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'
                }`}
            >
                {isPaused ? <Play className="w-5 h-5 ml-0.5" /> : <Pause className="w-5 h-5" />}
            </button>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="overflow-y-auto p-6 pt-4 space-y-4 no-scrollbar">
        {/* Definition */}
        <p className="text-slate-600 text-sm italic border-l-2 border-slate-300 pl-3">
            "{data.definition}"
        </p>

        {/* Tenses */}
        <div className="space-y-3">
           <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Conversation Tenses</h3>
           
           {(Object.keys(data.tenses) as Array<keyof typeof data.tenses>).map((tense) => {
             const config = tenseConfig[tense];
             const sentence = data.tenses[tense];
             const Icon = config.icon;

             return (
               <div key={tense} className="bg-slate-50 p-3 rounded-xl border border-slate-100 relative">
                 <div className="flex items-center gap-1.5 mb-2">
                    <div className={`p-1 rounded-md ${config.bg}`}>
                        <Icon className={`w-3 h-3 ${config.color}`} />
                    </div>
                    <span className={`text-[10px] font-bold uppercase tracking-wide ${config.color}`}>
                        {config.label}
                    </span>
                 </div>
                 
                 <div className="flex justify-between items-start gap-2">
                   <p className="text-slate-800 font-medium text-sm leading-snug">
                     {sentence.english}
                   </p>
                   <button 
                      onClick={() => speak(sentence.english, `sent-${tense}`)}
                      className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-white rounded-full transition-colors shrink-0"
                   >
                      <Volume2 className="w-4 h-4" />
                   </button>
                 </div>
                 <p className="text-slate-500 text-xs mt-1">{sentence.thai}</p>
               </div>
             );
           })}
        </div>
      </div>

      {/* Loading Bar Overlay if refreshing */}
      {isProcessing && !isPaused && (
          <div className="absolute top-0 left-0 w-full h-1 bg-indigo-100">
              <div className="h-full bg-indigo-500 animate-loading-bar"></div>
          </div>
      )}
      
      <style>{`
        @keyframes loading-bar {
            0% { width: 0%; margin-left: 0; }
            50% { width: 50%; margin-left: 25%; }
            100% { width: 0%; margin-left: 100%; }
        }
        .animate-loading-bar {
            animation: loading-bar 1.5s infinite ease-in-out;
        }
      `}</style>
    </div>
  );
};