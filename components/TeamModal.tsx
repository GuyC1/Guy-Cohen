
import React, { useState } from 'react';
import { RetroBoard } from '../types';

interface TeamModalProps {
  isOpen: boolean;
  onClose: () => void;
  board: RetroBoard;
  onInvite: (email: string) => void;
}

const TeamModal: React.FC<TeamModalProps> = ({ isOpen, onClose, board, onInvite }) => {
  const [email, setEmail] = useState('');

  if (!isOpen) return null;

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim() && /^\S+@\S+\.\S+$/.test(email)) {
      onInvite(email.trim());
      setEmail('');
    } else {
      alert("Please enter a valid email address.");
    }
  };

  const handleEmailInvite = (e: React.MouseEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(`Invitation: ${board.title} Retrospective`);
    const body = encodeURIComponent(`Hi team,\n\nPlease join the retrospective for "${board.title}" here:\n\n${window.location.href}\n\nLet's share some feedback!`);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gett-black/80 backdrop-blur-sm">
      <div className="bg-white dark:bg-gett-cardDark rounded-[2rem] shadow-2xl w-full max-w-md overflow-hidden flex flex-col border border-transparent dark:border-gray-800">
        <div className="px-8 py-8 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-black text-gett-black dark:text-white tracking-tight">Team Members</h2>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">Manage Access</p>
          </div>
          <button onClick={onClose} className="text-gray-300 hover:text-gett-black p-2 rounded-full transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="p-8 space-y-6">
          <form onSubmit={handleInvite} className="space-y-3">
            <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest block">Add Collaborator</label>
            <div className="flex gap-2">
              <input 
                type="email" 
                placeholder="colleague@company.com"
                className="flex-grow bg-gray-50 dark:bg-gett-black border-2 border-transparent focus:border-gett-yellow/20 rounded-xl px-4 py-3 text-sm font-medium outline-none"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <button type="submit" className="px-4 py-3 bg-gett-black dark:bg-gett-yellow text-white dark:text-gett-black rounded-xl font-black text-[10px] uppercase tracking-widest hover:opacity-90 active:scale-95 transition-all">
                Add
              </button>
            </div>
          </form>

          <div className="space-y-3">
            <h3 className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Invited ({board.invitedEmails?.length || 0})</h3>
            <div className="max-h-40 overflow-y-auto space-y-2 pr-2">
              {board.invitedEmails && board.invitedEmails.length > 0 ? (
                board.invitedEmails.map((e, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gett-black/40 rounded-xl border border-gray-100 dark:border-gray-800">
                    <div className="w-6 h-6 rounded-lg bg-gett-yellow/10 flex items-center justify-center text-[10px]">📧</div>
                    <span className="text-xs font-bold text-gray-600 dark:text-gray-300 truncate">{e}</span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-gray-400 italic">No team members invited yet.</p>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100 dark:border-gray-800">
            <button 
              onClick={handleEmailInvite}
              className="w-full py-4 bg-gett-yellow text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-gett-yellow/20 hover:bg-gett-black transition-all active:scale-95 flex items-center justify-center gap-3"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
              Invite via Email
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeamModal;
