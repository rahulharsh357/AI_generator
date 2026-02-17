
import React from 'react';
import { History, Clock, Trash2 } from 'lucide-react';
import { ImageHistoryItem } from '../types';

interface HistorySidebarProps {
  history: ImageHistoryItem[];
  onSelectItem: (item: ImageHistoryItem) => void;
  onClear: () => void;
}

const HistorySidebar: React.FC<HistorySidebarProps> = ({ history, onSelectItem, onClear }) => {
  return (
    <aside className="w-80 border-l border-slate-800 bg-slate-900 flex flex-col hidden lg:flex">
      <div className="p-4 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <History className="w-5 h-5 text-slate-400" />
          <h2 className="font-semibold text-slate-200">History</h2>
        </div>
        <button 
          onClick={onClear}
          className="p-2 text-slate-500 hover:text-red-400 transition-colors"
          title="Clear history"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-4">
        {history.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-500 text-center px-4">
            <Clock className="w-12 h-12 mb-4 opacity-20" />
            <p className="text-sm">Your creation history will appear here.</p>
          </div>
        ) : (
          history.map((item) => (
            <button
              key={item.id}
              onClick={() => onSelectItem(item)}
              className="group relative w-full aspect-square rounded-xl overflow-hidden border border-slate-800 hover:border-blue-500 transition-all bg-slate-800"
            >
              <img 
                src={item.url} 
                alt={item.prompt} 
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2">
                <p className="text-[10px] text-white truncate text-left w-full font-medium">
                  {item.prompt}
                </p>
              </div>
            </button>
          ))
        )}
      </div>
    </aside>
  );
};

export default HistorySidebar;
