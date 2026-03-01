
export enum RetroCategory {
  KEEP = 'KEEP',
  STOP = 'STOP',
  START = 'START'
}

export interface RetroItem {
  id: string;
  content: string;
  category: RetroCategory;
  author: string; 
  timestamp: number;
  votes: number; 
}

export interface RetroBoard {
  id: string;
  title: string;
  createdAt: number;
  items: RetroItem[];
  invitedEmails?: string[]; 
  syncId?: string; 
  lastSync?: number; 
}

export interface RetroSummary {
  mainThemes: string[];
  sentiment: 'Positive' | 'Neutral' | 'Negative';
  sentimentAnalysis: string;
  actionItems: string[];
  overallSummary: string;
}
