
import React, { useState, useRef } from 'react';
import { RetroBoard, RetroCategory } from '../types';

interface DashboardProps {
  boards: RetroBoard[];
  onCreate: (title: string) => void;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onImport: (data: RetroBoard[]) => void;
  onExport: () => void;
  isInitializing?: boolean;
}

const Dashboard: React.FC<DashboardProps> = ({ boards, onCreate, onSelect, onDelete, onImport, onExport, isInitializing }) => {
  const [newTitle, setNewTitle] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTitle.trim()) {
      onCreate(newTitle.trim());
      setNewTitle('');
      setIsCreating(false);
    }
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    e.preventDefault();
    if (window.confirm("Are you sure you want to delete this board and all its feedback? This is permanent.")) {
      onDelete(id);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (Array.isArray(json)) {
          onImport(json);
          alert("Vault restored successfully!");
        } else {
          throw new Error("Invalid format");
        }
      } catch (err) {
        alert("Failed to restore vault. Please ensure the file is a valid RetroPulse backup.");
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="flex-grow p-4 md:p-12 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="max-w-7xl mx-auto">
        <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 md:mb-16">
          <div className="flex-grow">
            <h2 className="text-4xl md:text-7xl font-black text-gett-black dark:text-white tracking-tighter mb-4 leading-tight">
              Retro <span className="text-gett-yellow">Vault.</span>
            </h2>
            <p className="text-base md:text-xl text-gray-500 dark:text-gray-400 font-medium max-w-xl">
              Team retrospective space. Live-synced and shareable via link.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex bg-gray-100 dark:bg-gett-darkGray p-1 rounded-2xl border border-gray-200 dark:border-gray-800">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 sm:flex-initial px-4 py-3 md:px-6 md:py-4 text-gett-black dark:text-white rounded-xl font-black text-[9px] uppercase tracking-widest hover:bg-white dark:hover:bg-gett-black transition-all active:scale-95 flex items-center justify-center gap-2"
                title="Restore"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0l-4-4m4 4v12" /></svg>
                Restore
              </button>
              <button
                onClick={onExport}
                disabled={boards.length === 0}
                className="flex-1 sm:flex-initial px-4 py-3 md:px-6 md:py-4 text-gett-black dark:text-white rounded-xl font-black text-[9px] uppercase tracking-widest hover:bg-white dark:hover:bg-gett-black transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-30"
                title="Export"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                Export
              </button>
            </div>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept=".json" 
              onChange={handleFileChange} 
            />
            <button
              onClick={() => setIsCreating(true)}
              disabled={isInitializing}
              className="px-8 py-4 md:px-10 md:py-5 bg-gett-yellow text-white rounded-2xl font-black text-xs md:text-sm uppercase tracking-widest shadow-xl hover:bg-gett-black transition-all transform active:scale-95 whitespace-nowrap disabled:opacity-50"
            >
              {isInitializing ? 'Creating...' : 'New Retro'}
            </button>
          </div>
        </header>

        {isCreating && (
          <div className="mb-10 p-6 md:p-8 bg-gett-yellow rounded-[1.5rem] md:rounded-[2rem] animate-in zoom-in duration-200 shadow-xl">
            <form onSubmit={handleCreate} className="flex flex-col md:flex-row gap-4 items-center">
              <input
                type="text"
                autoFocus
                placeholder="Retro Title (e.g. Sprint 24 Recap)"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full flex-grow bg-white border-none rounded-xl md:rounded-2xl px-5 py-3.5 md:px-6 md:py-4 text-gett-black font-bold outline-none text-sm"
              />
              <div className="flex gap-2 w-full md:w-auto">
                <button type="submit" className="flex-grow md:flex-initial bg-gett-black text-white px-6 py-3.5 md:px-8 md:py-4 rounded-xl md:rounded-2xl font-black text-[10px] uppercase tracking-widest">Start</button>
                <button type="button" onClick={() => setIsCreating(false)} className="bg-white/30 text-gett-black px-6 py-3.5 rounded-xl md:rounded-2xl font-black text-[10px] uppercase tracking-widest">Cancel</button>
              </div>
            </form>
          </div>
        )}

        {boards.length === 0 && !isInitializing ? (
          <div className="py-24 md:py-32 text-center border-4 border-dashed border-gray-100 dark:border-gray-800 rounded-[1.5rem] md:rounded-[2rem]">
            <h3 className="text-xl md:text-2xl font-black text-gett-black dark:text-white mb-2 uppercase tracking-tight">Empty Vault</h3>
            <p className="text-sm text-gray-400 font-medium px-4">No retrospectives found. Click "New Retro" to start a live session.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-10">
            {boards.map((board) => (
              <div 
                key={board.id}
                className="group relative flex flex-col bg-white dark:bg-gett-cardDark rounded-[1.5rem] md:rounded-[2rem] overflow-hidden gett-shadow border border-gray-50 dark:border-gray-800 hover:border-gett-yellow transition-all"
              >
                <button 
                  onClick={(e) => handleDelete(e, board.id)}
                  className="absolute top-4 right-4 p-3 md:p-4 text-white bg-red-600 rounded-full transition-all z-50 active:scale-75 shadow-xl md:opacity-0 group-hover:opacity-100 cursor-pointer"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 md:h-5 md:w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>

                <div onClick={() => onSelect(board.id)} className="cursor-pointer flex-grow relative z-10 flex flex-col">
                  <div className="bg-gett-yellow p-6 md:p-8 pb-8 flex flex-col items-center justify-center text-center relative flex-shrink-0">
                    <div className="absolute top-3 left-3 flex items-center gap-1 bg-black/20 text-white text-[7px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full backdrop-blur-md">
                      <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></span>
                      Cloud
                    </div>
                    <h4 className="text-lg md:text-2xl font-black text-white leading-tight mb-2 max-w-[90%] break-words">{board.title}</h4>
                    <div className="h-1 w-8 bg-white/30 rounded-full"></div>
                  </div>
                  
                  <div className="bg-white dark:bg-gett-cardDark p-6 md:p-8 pt-8 flex flex-col items-center justify-center relative flex-grow">
                    <div className="absolute top-[-20px] flex gap-2">
                       <div className="bg-white dark:bg-gett-black p-2 md:p-3 rounded-xl md:rounded-2xl shadow-xl text-lg">🚀</div>
                    </div>
                    <span className="text-gett-yellow text-sm md:text-xl font-black tracking-tight mb-4">{new Date(board.createdAt).getFullYear()}</span>
                    <div className="w-full flex items-center justify-around border-t border-gray-100 dark:border-gray-800 pt-5">
                      <div className="text-center">
                        <span className="block text-xl md:text-2xl font-black leading-none">{board.items.length}</span>
                        <span className="text-[7px] md:text-[8px] font-black uppercase tracking-widest text-gray-400 mt-1">Items</span>
                      </div>
                      <div className="h-8 md:h-10 w-px bg-gray-100 dark:bg-gray-800"></div>
                      <div className="flex -space-x-1">
                        {[RetroCategory.KEEP, RetroCategory.STOP, RetroCategory.START].map(cat => {
                           const count = board.items.filter(i => i.category === cat).length;
                           const color = cat === 'KEEP' ? 'bg-green-500' : cat === 'STOP' ? 'bg-red-500' : 'bg-blue-500';
                           return count > 0 ? <div key={cat} className={`w-3 h-3 md:w-3.5 md:h-3.5 rounded-full border-2 border-white dark:border-gett-cardDark ${color}`}></div> : null;
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
