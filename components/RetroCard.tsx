
import React, { useState, useRef } from 'react';
import { RetroItem, RetroCategory } from '../types';

interface RetroCardProps {
  item: RetroItem;
  onDelete: (id: string) => void;
  onEdit: (id: string, newContent: string) => void;
  onVote: (id: string) => void;
  onDownvote: (id: string) => void;
}

const RetroCard: React.FC<RetroCardProps> = ({ item, onDelete, onEdit, onVote, onDownvote }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editTab, setEditTab] = useState<'write' | 'preview'>('write');
  const [tempContent, setTempContent] = useState(item.content);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const getCategoryTheme = () => {
    switch (item.category) {
      case RetroCategory.KEEP: 
        return { 
          border: 'border-green-500', 
          bg: 'bg-green-500', 
          icon: (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 md:h-4 md:w-4" viewBox="0 0 20 20" fill="currentColor">
              <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 10.333z" />
            </svg>
          ) 
        };
      case RetroCategory.STOP: 
        return { 
          border: 'border-red-500', 
          bg: 'bg-red-500', 
          icon: (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 md:h-4 md:w-4" viewBox="0 0 20 20" fill="currentColor">
              <path d="M18 9.5a1.5 1.5 0 11-3 0v-6a1.5 1.5 0 013 0v6zM14 9.667v-5.43a2 2 0 00-1.106-1.79l-.05-.025A4 4 0 0011.057 2H5.64a2 2 0 00-1.962 1.608l-1.2 6A2 2 0 004.44 12H8v4a2 2 0 002 2 1 1 0 001-1v-.667a4 4 0 01.8-2.4l1.4-2.266z" />
            </svg>
          ) 
        };
      case RetroCategory.START: 
        return { 
          border: 'border-blue-500', 
          bg: 'bg-blue-500', 
          icon: (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 md:h-4 md:w-4" viewBox="0 0 20 20" fill="currentColor">
              <path d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM15.657 5.757a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM18 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zM5.05 6.464A1 1 0 106.464 5.05l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM5 10a1 1 0 01-1 1H3a1 1 0 110-2h1a1 1 0 011 1zM8 16v-1h4v1a2 2 0 11-4 0zM12 14c.015-.34.208-.646.477-.859a4 4 0 10-4.954 0c.27.213.462.519.477.859h4z" />
            </svg>
          ) 
        };
      default: return { border: 'border-gray-200', bg: 'bg-gray-200', icon: null };
    }
  };

  const renderMarkdown = (text: string) => {
    if (!text) return { __html: '' };
    let html = text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/^-\s(.*)$/gm, '<li>$1</li>');
    
    if (html.includes('<li>')) {
      html = html.replace(/(<li>.*<\/li>)/gms, '<ul class="list-disc pl-5 my-2">$1</ul>');
    }

    return { __html: html.replace(/\n/g, '<br/>') };
  };

  const handleDelete = () => {
    if (window.confirm("Are you sure you want to delete this item? This cannot be undone.")) {
      onDelete(item.id);
    }
  };

  const theme = getCategoryTheme();
  const dateObj = new Date(item.timestamp);
  const formattedDate = dateObj.toLocaleDateString([], { month: 'short', day: 'numeric' });
  const formattedTime = dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className={`p-4 md:p-5 mb-4 rounded-xl gett-shadow group transition-all relative border-2 ${
      isEditing 
        ? 'bg-orange-50/30 dark:bg-gett-yellow/5 border-gett-yellow' 
        : 'bg-white dark:bg-gett-cardDark border-gray-100 dark:border-gray-800'
    }`}>
      <div className={`absolute top-0 left-0 bottom-0 w-1 rounded-l-xl ${theme.bg}`}></div>
      
      {isEditing ? (
        <div className="pl-2 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex bg-gray-100 dark:bg-gett-black p-1 rounded-lg gap-1">
              <button 
                onClick={() => setEditTab('write')}
                className={`px-3 py-1 text-[9px] font-black uppercase rounded ${editTab === 'write' ? 'bg-white dark:bg-gett-cardDark shadow-sm' : 'text-gray-400'}`}
              >
                Write
              </button>
              <button 
                onClick={() => setEditTab('preview')}
                className={`px-3 py-1 text-[9px] font-black uppercase rounded ${editTab === 'preview' ? 'bg-white dark:bg-gett-cardDark shadow-sm' : 'text-gray-400'}`}
              >
                Preview
              </button>
            </div>
          </div>

          <textarea
            ref={textareaRef}
            className={`w-full p-3 text-sm font-medium bg-white dark:bg-gett-black border-2 border-transparent focus:border-gett-yellow/20 rounded-lg outline-none resize-none min-h-[120px] ${editTab === 'preview' ? 'hidden' : 'block'}`}
            value={tempContent}
            onChange={(e) => setTempContent(e.target.value)}
            autoFocus
          />
          
          {editTab === 'preview' && (
            <div 
              className="w-full p-3 text-sm bg-gray-50 dark:bg-gett-black rounded-lg min-h-[120px] prose dark:prose-invert max-w-none"
              dangerouslySetInnerHTML={renderMarkdown(tempContent || '_No content to preview_')}
            />
          )}

          <div className="flex gap-2 pt-2 border-t border-gray-100 dark:border-gray-800">
            <button 
              onClick={() => { onEdit(item.id, tempContent); setIsEditing(false); }} 
              className="px-4 py-1.5 bg-gett-yellow text-white text-[9px] font-black uppercase tracking-widest rounded-md"
            >
              Save
            </button>
            <button 
              onClick={() => setIsEditing(false)} 
              className="px-4 py-1.5 text-gray-400 text-[9px] font-black uppercase tracking-widest"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="flex justify-between items-start pl-2">
            <div className="flex flex-col gap-2 flex-grow">
              <div className={`flex items-center gap-2 px-2 py-0.5 md:px-3 md:py-1 rounded-full w-fit mb-1 ${theme.bg} text-white shadow-sm`}>
                {theme.icon}
                <span className="text-[9px] md:text-[10px] font-black uppercase tracking-wider">{item.category}</span>
              </div>
              <div 
                className="text-sm font-medium leading-relaxed prose dark:prose-invert max-w-none pr-4"
                dangerouslySetInnerHTML={renderMarkdown(item.content)}
              />
            </div>
            <div className="flex gap-1 group-hover:opacity-100 lg:opacity-0 transition-opacity ml-1 shrink-0">
              <button onClick={() => setIsEditing(true)} className="text-gray-300 hover:text-gett-yellow p-1" title="Edit">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
              </button>
              <button onClick={handleDelete} className="text-gray-300 hover:text-red-600 p-1" title="Delete">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
              </button>
            </div>
          </div>
          
          <div className="mt-4 flex items-end justify-between pl-2">
            <div className="flex items-center gap-2">
              <div className="flex items-center bg-gray-50 dark:bg-gett-black rounded-full p-1 border border-gray-100 dark:border-gray-800 shadow-inner">
                <button
                  onClick={() => onVote(item.id)}
                  className="w-7 h-7 md:w-8 md:h-8 flex items-center justify-center rounded-full bg-white dark:bg-gett-cardDark text-gett-yellow hover:bg-gett-yellow hover:text-white transition-all active:scale-90 shadow-sm"
                >
                  <span className="font-black text-base md:text-lg">+</span>
                </button>
                <span className="px-2 md:px-3 text-[11px] font-black text-gett-black dark:text-white min-w-[25px] text-center">{item.votes || 0}</span>
                {(item.votes || 0) > 0 && (
                  <button
                    onClick={() => onDownvote(item.id)}
                    className="w-7 h-7 md:w-8 md:h-8 flex items-center justify-center rounded-full bg-white dark:bg-gett-cardDark text-gray-400 hover:bg-red-500 hover:text-white transition-all active:scale-90 shadow-sm"
                  >
                    <span className="font-black text-base md:text-lg">-</span>
                  </button>
                )}
              </div>
            </div>
            
            <div className="text-right">
              <div className="text-[8px] md:text-[9px] font-black text-gett-yellow uppercase tracking-widest mb-0.5 truncate max-w-[100px]">
                By {item.author || 'Anon'}
              </div>
              <div className="text-[8px] text-gray-400 font-bold uppercase tracking-widest bg-gray-50 dark:bg-gett-black/40 px-1.5 py-0.5 rounded inline-block">
                {formattedTime}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default RetroCard;
