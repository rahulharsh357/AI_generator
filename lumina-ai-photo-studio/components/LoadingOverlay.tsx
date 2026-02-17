
import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';

const MESSAGES = [
  "Consulting with the artistic AI...",
  "Applying professional color grades...",
  "Enhancing skin textures for realism...",
  "Refining pixels for 4K clarity...",
  "Intelligently removing artifacts...",
  "Finalizing your masterpiece..."
];

const LoadingOverlay: React.FC = () => {
  const [msgIndex, setMsgIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMsgIndex((prev) => (prev + 1) % MESSAGES.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="relative">
        <div className="w-20 h-20 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
        <div className="absolute inset-0 flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-blue-400 animate-pulse" />
        </div>
      </div>
      <p className="mt-6 text-lg font-medium text-white tracking-wide">{MESSAGES[msgIndex]}</p>
      <div className="mt-2 flex gap-1">
        {[0, 1, 2].map((i) => (
          <div 
            key={i} 
            className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce"
            style={{ animationDelay: `${i * 0.15}s` }}
          ></div>
        ))}
      </div>
    </div>
  );
};

export default LoadingOverlay;
