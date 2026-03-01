
import React, { useState, useEffect, useCallback } from 'react';
import { RetroItem, RetroCategory, RetroSummary, RetroBoard } from './types';
import RetroCard from './components/RetroCard';
import SummaryModal from './components/SummaryModal';
import Dashboard from './components/Dashboard';
import TeamModal from './components/TeamModal';
import { generateRetroSummary } from './services/geminiService';

const STORAGE_KEYS = {
  VAULT: 'retropulse_vault_stable',
  ACTIVE_ID: 'retropulse_active_id',
  THEME: 'retropulse_theme',
  DRAFTS: 'retropulse_drafts_v1',
  USER_NAME: 'retropulse_user_identity'
};

const SYNC_API = "https://jsonblob.com/api/jsonBlob";

interface DraftEntry {
  content: string;
  author: string;
}

interface BoardDrafts {
  [RetroCategory.KEEP]: DraftEntry;
  [RetroCategory.STOP]: DraftEntry;
  [RetroCategory.START]: DraftEntry;
}

interface AllDrafts {
  [boardId: string]: BoardDrafts;
}

const App: React.FC = () => {
  const [userName, setUserName] = useState(() => {
    return localStorage.getItem(STORAGE_KEYS.USER_NAME) || '';
  });

  const [boards, setBoards] = useState<RetroBoard[]>(() => {
    const vault = localStorage.getItem(STORAGE_KEYS.VAULT);
    if (vault) {
      try {
        const data = JSON.parse(vault);
        if (Array.isArray(data)) return data;
      } catch (e) { console.error("Vault error", e); }
    }
    return [];
  });

  const [activeBoardId, setActiveBoardId] = useState<string | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem(STORAGE_KEYS.THEME) as 'light' | 'dark') || 'light';
  });

  // Mobile navigation state
  const [activeMobileTab, setActiveMobileTab] = useState<RetroCategory>(RetroCategory.KEEP);

  const [allDrafts, setAllDrafts] = useState<AllDrafts>(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.DRAFTS);
    if (stored) {
      try { return JSON.parse(stored); } catch (e) { }
    }
    return {};
  });

  const [isSummarizing, setIsSummarizing] = useState(false);
  const [summary, setSummary] = useState<RetroSummary | null>(null);
  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<number>(0);
  const [isInitializing, setIsInitializing] = useState(false);

  const activeBoard = boards.find(b => b.id === activeBoardId);

  const getActiveDrafts = (): BoardDrafts => {
    if (!activeBoardId) return {
      [RetroCategory.KEEP]: { content: '', author: userName },
      [RetroCategory.STOP]: { content: '', author: userName },
      [RetroCategory.START]: { content: '', author: userName },
    };

    return allDrafts[activeBoardId] || {
      [RetroCategory.KEEP]: { content: '', author: userName },
      [RetroCategory.STOP]: { content: '', author: userName },
      [RetroCategory.START]: { content: '', author: userName },
    };
  };

  const currentDrafts = getActiveDrafts();

  const updateDraft = (category: RetroCategory, field: 'content' | 'author', value: string) => {
    if (!activeBoardId) return;
    setAllDrafts(prev => ({
      ...prev,
      [activeBoardId]: {
        ...currentDrafts,
        [category]: {
          ...currentDrafts[category],
          [field]: value
        }
      }
    }));
  };

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.DRAFTS, JSON.stringify(allDrafts));
  }, [allDrafts]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.USER_NAME, userName);
  }, [userName]);

  const updateUrlParam = (syncId: string | null) => {
    const url = new URL(window.location.href);
    if (syncId) url.searchParams.set('retro', syncId);
    else url.searchParams.delete('retro');
    window.history.replaceState({}, '', url.toString());
  };

  const pushToCloud = useCallback(async (board: RetroBoard) => {
    if (!board.syncId) return;
    try {
      await fetch(`${SYNC_API}/${board.syncId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...board, lastSync: Date.now() })
      });
      setLastSyncTime(Date.now());
    } catch (err) {
      console.error("Cloud push failed", err);
    }
  }, []);

  const pullFromCloud = useCallback(async (syncId: string) => {
    try {
      const response = await fetch(`${SYNC_API}/${syncId}`);
      if (!response.ok) return;
      const remoteBoard = await response.json() as RetroBoard;
      
      setBoards(prev => {
        const exists = prev.find(b => b.syncId === syncId);
        if (!exists) {
          return [{ ...remoteBoard, id: Math.random().toString(36).substr(2, 9) }, ...prev];
        }
        return prev.map(b => {
          if (b.syncId === syncId) {
            if (!b.lastSync || (remoteBoard.lastSync && remoteBoard.lastSync > b.lastSync)) {
              return { ...remoteBoard, id: b.id }; 
            }
          }
          return b;
        });
      });
      setLastSyncTime(Date.now());
    } catch (err) {
      console.error("Cloud pull failed", err);
    }
  }, []);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const urlSyncId = urlParams.get('retro');
    if (urlSyncId) {
      const existing = boards.find(b => b.syncId === urlSyncId);
      if (existing) setActiveBoardId(existing.id);
      else {
        pullFromCloud(urlSyncId).then(() => {
          setBoards(current => {
            const found = current.find(b => b.syncId === urlSyncId);
            if (found) setActiveBoardId(found.id);
            return current;
          });
        });
      }
    }
  }, [pullFromCloud]);

  useEffect(() => {
    if (!activeBoard?.syncId) return;
    const interval = setInterval(() => pullFromCloud(activeBoard.syncId!), 5000);
    return () => clearInterval(interval);
  }, [activeBoard?.syncId, pullFromCloud]);

  useEffect(() => {
    updateUrlParam(activeBoard?.syncId || null);
  }, [activeBoardId, activeBoard?.syncId]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.VAULT, JSON.stringify(boards));
  }, [boards]);

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
  }, [theme]);

  const createBoard = async (title: string) => {
    setIsInitializing(true);
    const newId = Math.random().toString(36).substr(2, 9);
    const tempBoard: RetroBoard = {
      id: newId,
      title,
      createdAt: Date.now(),
      items: [],
      invitedEmails: []
    };
    try {
      const response = await fetch(SYNC_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...tempBoard, lastSync: Date.now() })
      });
      const location = response.headers.get('Location');
      if (location) {
        const syncId = location.split('/').pop()!;
        const finalBoard = { ...tempBoard, syncId, lastSync: Date.now() };
        setBoards(prev => [finalBoard, ...prev]);
        setActiveBoardId(newId);
      }
    } catch (err) {
      setBoards(prev => [tempBoard, ...prev]);
      setActiveBoardId(newId);
    } finally {
      setIsInitializing(false);
    }
  };

  const inviteMember = (email: string) => {
    if (!activeBoardId) return;
    setBoards(prev => {
      const updated = prev.map(b => {
        if (b.id === activeBoardId) {
          const emails = [...(b.invitedEmails || [])];
          if (!emails.includes(email)) emails.push(email);
          return { ...b, invitedEmails: emails, lastSync: Date.now() };
        }
        return b;
      });
      const target = updated.find(b => b.id === activeBoardId);
      if (target) pushToCloud(target);
      return updated;
    });
  };

  const addItem = (category: RetroCategory) => {
    const { content, author } = currentDrafts[category];
    if (!content.trim() || !activeBoardId) return;

    const newItem: RetroItem = {
      id: Math.random().toString(36).substr(2, 9),
      content: content.trim(),
      category,
      author: author.trim() || userName || 'Anonymous',
      timestamp: Date.now(),
      votes: 0,
    };

    setBoards(prev => {
      const updated = prev.map(b => 
        b.id === activeBoardId ? { ...b, items: [newItem, ...b.items], lastSync: Date.now() } : b
      );
      const target = updated.find(b => b.id === activeBoardId);
      if (target) pushToCloud(target);
      return updated;
    });

    updateDraft(category, 'content', '');
  };

  const deleteItem = (id: string) => {
    if (!activeBoardId) return;
    setBoards(prev => {
      const updated = prev.map(b => 
        b.id === activeBoardId ? { ...b, items: b.items.filter(i => i.id !== id), lastSync: Date.now() } : b
      );
      const target = updated.find(b => b.id === activeBoardId);
      if (target) pushToCloud(target);
      return updated;
    });
  };

  const updateItem = (id: string, newContent: string) => {
    if (!activeBoardId) return;
    setBoards(prev => {
      const updated = prev.map(b => 
        b.id === activeBoardId ? { 
          ...b, 
          lastSync: Date.now(),
          items: b.items.map(item => item.id === id ? { ...item, content: newContent } : item) 
        } : b
      );
      const target = updated.find(b => b.id === activeBoardId);
      if (target) pushToCloud(target);
      return updated;
    });
  };

  const handleVoteChange = (id: string, delta: number) => {
    if (!activeBoardId) return;
    setBoards(prev => {
      const updated = prev.map(b => 
        b.id === activeBoardId ? { 
          ...b, 
          lastSync: Date.now(),
          items: b.items.map(item => 
            item.id === id 
              ? { ...item, votes: Math.max(0, (item.votes || 0) + delta) } 
              : item
          ) 
        } : b
      );
      const target = updated.find(b => b.id === activeBoardId);
      if (target) pushToCloud(target);
      return updated;
    });
  };

  const handleSummarize = async () => {
    if (!activeBoard || activeBoard.items.length === 0) return;
    setIsSummarizing(true);
    try {
      const result = await generateRetroSummary(activeBoard.items);
      setSummary(result);
    } catch (err: any) { alert("AI analysis failed."); } 
    finally { setIsSummarizing(false); }
  };

  const handleShare = () => {
    const currentUrl = window.location.href;
    navigator.clipboard.writeText(currentUrl).then(() => alert("Live link copied!"));
  };

  const COLUMNS = [
    { cat: RetroCategory.KEEP, label: 'Keep', fullLabel: 'Keep Doing', color: 'green', icon: '👍' },
    { cat: RetroCategory.STOP, label: 'Stop', fullLabel: 'Stop Doing', color: 'red', icon: '👎' },
    { cat: RetroCategory.START, label: 'Start', fullLabel: 'Start Doing', color: 'blue', icon: '💡' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-gett-black selection:bg-gett-yellow selection:text-gett-black theme-transition">
      <nav className="sticky top-0 z-40 bg-white/80 dark:bg-gett-black/80 backdrop-blur-md border-b border-gray-100 dark:border-gray-800 px-4 py-4 md:px-12">
        <div className="max-w-7xl mx-auto flex justify-between items-center gap-4">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveBoardId(null)}>
            <div className="w-10 h-10 md:w-12 md:h-12 bg-gett-black dark:bg-gett-yellow rounded-xl md:rounded-2xl flex items-center justify-center shadow-lg transition-transform hover:scale-105">
               <span className="text-gett-yellow dark:text-gett-black font-black text-xl md:text-2xl">R</span>
            </div>
            <div className="hidden sm:block">
              <h1 className="text-lg md:text-2xl font-black text-gett-black dark:text-white leading-none tracking-tight">RetroPulse</h1>
              <p className="text-[8px] text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] font-black mt-1">Live Sync</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 md:gap-4">
            <button onClick={() => setTheme(prev => prev === 'light' ? 'dark' : 'light')} className="p-2 md:p-2.5 rounded-xl bg-gray-100 dark:bg-gett-darkGray text-gett-black dark:text-white transition-colors">
              {theme === 'light' ? '🌙' : '☀️'}
            </button>
            
            {activeBoardId ? (
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setIsTeamModalOpen(true)}
                  className="p-2 md:px-4 md:py-2 bg-gray-100 dark:bg-gett-darkGray rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-gett-yellow hover:text-white transition-all"
                  title="Team"
                >
                  <span className="md:inline hidden">👥 Team ({activeBoard?.invitedEmails?.length || 0})</span>
                  <span className="md:hidden">👥</span>
                </button>
                <button
                  onClick={handleSummarize}
                  disabled={isSummarizing || !activeBoard || activeBoard.items.length === 0}
                  className="px-4 py-2 md:px-6 md:py-3 rounded-xl font-black text-[9px] md:text-[10px] uppercase tracking-widest bg-gett-yellow text-white hover:bg-gett-black transition-all disabled:opacity-30 shadow-lg"
                >
                  {isSummarizing ? '...' : 'Summarize'}
                </button>
              </div>
            ) : (
               <div className="flex items-center gap-2">
                 <div className="h-6 w-px bg-gray-200 dark:bg-gray-800 mx-1"></div>
                 <div className="flex items-center gap-2 bg-gray-50 dark:bg-gett-darkGray px-3 py-1.5 rounded-xl border border-gray-100 dark:border-gray-800">
                    <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest sm:inline hidden">Me:</span>
                    <input 
                      type="text" 
                      placeholder="Name"
                      className="bg-transparent text-[10px] font-black uppercase text-gett-yellow outline-none w-16 sm:w-24"
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                    />
                  </div>
               </div>
            )}
          </div>
        </div>
      </nav>

      {!activeBoardId ? (
        <Dashboard 
          boards={boards} 
          onCreate={createBoard} 
          onSelect={setActiveBoardId} 
          onDelete={(id) => setBoards(prev => prev.filter(b => b.id !== id))} 
          onImport={setBoards} 
          onExport={() => {}} 
          isInitializing={isInitializing} 
        />
      ) : (
        <>
          <header className="px-4 pt-8 md:px-12 md:pt-12">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <button onClick={() => setActiveBoardId(null)} className="p-3 rounded-2xl bg-gray-50 dark:bg-gett-darkGray hover:bg-gett-yellow hover:text-white text-gray-400 transition-all shadow-sm">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                </button>
                <div className="min-w-0">
                  <h2 className="text-2xl md:text-5xl font-black text-gett-black dark:text-white tracking-tighter leading-tight truncate">
                    {activeBoard?.title}
                  </h2>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                    <span className="text-[9px] font-black text-green-500 uppercase tracking-widest">Active Session</span>
                  </div>
                </div>
              </div>
              <button 
                onClick={handleShare}
                className="w-full md:w-auto px-6 py-3.5 bg-gett-black dark:bg-white text-white dark:text-gett-black rounded-xl md:rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-gett-yellow transition-all active:scale-95 shadow-xl flex items-center justify-center gap-3"
              >
                Share Board
              </button>
            </div>
          </header>

          {/* Mobile Category Switcher */}
          <div className="sticky top-[73px] md:top-[81px] z-30 lg:hidden px-4 mt-8 bg-white/80 dark:bg-gett-black/80 backdrop-blur-md py-2 border-b border-gray-100 dark:border-gray-800">
            <div className="flex bg-gray-100 dark:bg-gett-darkGray p-1 rounded-xl">
              {COLUMNS.map((col) => (
                <button
                  key={col.cat}
                  onClick={() => setActiveMobileTab(col.cat)}
                  className={`flex-1 py-2.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
                    activeMobileTab === col.cat 
                      ? 'bg-white dark:bg-gett-black text-gett-yellow shadow-md' 
                      : 'text-gray-400'
                  }`}
                >
                  {col.icon} {col.label}
                </button>
              ))}
            </div>
          </div>

          <main className="flex-grow p-4 md:p-12">
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
              {COLUMNS.map((column) => (
                <section 
                  key={column.cat} 
                  className={`flex flex-col ${activeMobileTab !== column.cat ? 'hidden lg:flex' : 'flex'}`}
                >
                  <div className="hidden lg:flex items-center gap-4 mb-8">
                    <div className={`w-12 h-12 rounded-2xl bg-white dark:bg-gett-cardDark border-4 border-${column.color}-500/20 shadow-sm flex items-center justify-center text-2xl`}>{column.icon}</div>
                    <h3 className="text-2xl font-black uppercase tracking-tight leading-none">{column.fullLabel}</h3>
                  </div>
                  
                  <div className="mb-6 md:mb-8 p-1 bg-white dark:bg-gett-cardDark rounded-[1.5rem] md:rounded-[2rem] gett-shadow border border-gray-100 dark:border-gray-800 focus-within:border-gett-yellow transition-all">
                    <textarea
                      placeholder={`Draft your ${column.label.toLowerCase()}...`}
                      className="w-full min-h-[100px] p-5 md:p-6 text-sm font-medium border-none bg-transparent focus:ring-0 outline-none resize-none"
                      value={currentDrafts[column.cat].content}
                      onChange={(e) => updateDraft(column.cat, 'content', e.target.value)}
                    />
                    <div className="px-5 md:px-6 pb-2">
                       <div className="flex items-center gap-2 text-[9px] font-black text-gray-400 uppercase tracking-widest">
                         By:
                         <input 
                           type="text" 
                           placeholder="Anonymous"
                           className="bg-gray-50 dark:bg-gett-black/40 px-2 py-1 rounded outline-none text-gett-yellow w-full font-black uppercase"
                           value={currentDrafts[column.cat].author}
                           onChange={(e) => updateDraft(column.cat, 'author', e.target.value)}
                         />
                       </div>
                    </div>
                    <div className="p-2">
                      <button 
                        onClick={() => addItem(column.cat)}
                        className="w-full py-3.5 bg-gett-black dark:bg-gett-yellow text-white dark:text-gett-black rounded-xl md:rounded-2xl text-[9px] md:text-[10px] font-black uppercase tracking-widest hover:bg-gett-yellow dark:hover:bg-white transition-all active:scale-95 shadow-lg"
                      >
                        Submit {column.label}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {activeBoard?.items.filter(i => i.category === column.cat).map(item => (
                      <RetroCard key={item.id} item={item} onDelete={deleteItem} onEdit={updateItem} onVote={(id) => handleVoteChange(id, 1)} onDownvote={(id) => handleVoteChange(id, -1)} />
                    ))}
                    {activeBoard?.items.filter(i => i.category === column.cat).length === 0 && (
                      <div className="py-12 text-center border-2 border-dashed border-gray-100 dark:border-gray-800 rounded-[1.5rem] opacity-40">
                        <p className="text-[10px] font-black uppercase tracking-[0.2em]">No items yet</p>
                      </div>
                    )}
                  </div>
                </section>
              ))}
            </div>
          </main>
        </>
      )}

      {summary && <SummaryModal summary={summary} onClose={() => setSummary(null)} />}
      {activeBoard && (
        <TeamModal 
          isOpen={isTeamModalOpen} 
          onClose={() => setIsTeamModalOpen(false)} 
          board={activeBoard} 
          onInvite={inviteMember} 
        />
      )}
    </div>
  );
};

export default App;
