import React from 'react';
import { Loader2, Sparkles } from 'lucide-react';

export const LoadingView: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center h-full w-full bg-slate-50 space-y-6">
      <div className="relative">
        <div className="absolute inset-0 bg-indigo-500 blur-xl opacity-20 animate-pulse rounded-full"></div>
        <div className="relative w-20 h-20 bg-white rounded-2xl shadow-lg flex items-center justify-center">
          <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
        </div>
        <div className="absolute -top-2 -right-2 bg-yellow-400 p-1.5 rounded-full shadow-sm animate-bounce">
            <Sparkles className="w-4 h-4 text-yellow-900" />
        </div>
      </div>
      
      <div className="text-center space-y-2">
        <h2 className="text-xl font-bold text-slate-800">Analyzing Object...</h2>
        <p className="text-slate-500 text-sm">Finding the perfect words for you</p>
      </div>
    </div>
  );
};