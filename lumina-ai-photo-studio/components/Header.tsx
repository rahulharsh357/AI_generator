
import React from 'react';
import { Sparkles, Image as ImageIcon } from 'lucide-react';

const Header: React.FC = () => {
  return (
    <header className="h-16 border-b border-slate-800 bg-slate-900/50 backdrop-blur-md flex items-center justify-between px-6 sticky top-0 z-50">
      <div className="flex items-center gap-2">
        <div className="w-10 h-10 bg-gradient-to-tr from-blue-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
          <Sparkles className="text-white w-6 h-6" />
        </div>
        <div>
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 leading-tight">
            Lumina
          </h1>
          <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">AI Photo Studio</p>
        </div>
      </div>
      
      <nav className="hidden md:flex items-center gap-6">
        <a href="#" className="text-sm font-medium text-blue-400 border-b-2 border-blue-400 pb-1">Editor</a>
        <a href="#" className="text-sm font-medium text-slate-400 hover:text-white transition-colors">Generator</a>
        <a href="#" className="text-sm font-medium text-slate-400 hover:text-white transition-colors">Presets</a>
      </nav>

      <div className="flex items-center gap-4">
        <button className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium rounded-lg transition-all">
          My Gallery
        </button>
        <button className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition-all shadow-lg shadow-blue-600/20">
          Upgrade Pro
        </button>
      </div>
    </header>
  );
};

export default Header;
