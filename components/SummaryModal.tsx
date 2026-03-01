
import React, { useState } from 'react';
import { RetroSummary } from '../types';

interface SummaryModalProps {
  summary: RetroSummary;
  onClose: () => void;
}

const SummaryModal: React.FC<SummaryModalProps> = ({ summary, onClose }) => {
  const [exporting, setExporting] = useState(false);

  const handleExportToDoc = () => {
    setExporting(true);
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h1 style="color: #FF6B00;">Retrospective Summary</h1>
        <p><strong>Overall:</strong> ${summary.overallSummary}</p>
        <h2>Themes</h2>
        <ul>${summary.mainThemes.map(t => `<li>${t}</li>`).join('')}</ul>
        <h2>Action Items</h2>
        <ol>${summary.actionItems.map(a => `<li>${a}</li>`).join('')}</ol>
      </div>
    `;
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const data = [new ClipboardItem({ 'text/html': blob })];
    navigator.clipboard.write(data).then(() => {
      alert("Copied! Paste into Google Docs.");
      setExporting(false);
    });
  };

  const handleExportToPDF = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 md:p-4 bg-gett-black/80 backdrop-blur-sm print:p-0 print:bg-white print:static">
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #printable-retro-summary, #printable-retro-summary * { visibility: visible; }
          #printable-retro-summary {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            height: auto;
            margin: 0;
            padding: 40px;
            box-shadow: none !important;
            border: none !important;
            background: white !important;
            display: block !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .no-print { display: none !important; }
        }
      `}</style>
      <div 
        id="printable-retro-summary"
        className="bg-white dark:bg-gett-cardDark rounded-none md:rounded-[2rem] shadow-2xl w-full max-w-3xl h-full md:h-auto md:max-h-[90vh] overflow-hidden flex flex-col border border-transparent dark:border-gray-800 print:max-h-none print:shadow-none print:rounded-none"
      >
        <div className="px-6 py-5 md:px-8 md:py-8 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-white dark:bg-gett-cardDark flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 md:w-10 md:h-10 bg-gett-yellow rounded-lg md:rounded-xl flex items-center justify-center text-white font-black shadow-lg text-sm md:text-base">R</div>
            <div>
              <h2 className="text-lg md:text-2xl font-black text-gett-black dark:text-white tracking-tight">Status Analysis</h2>
              <p className="text-[8px] md:text-[10px] font-bold text-gray-400 uppercase tracking-widest">Automated</p>
            </div>
          </div>
          <button onClick={onClose} className="no-print text-gray-300 hover:text-gett-black p-2 rounded-full">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 md:h-6 md:w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="flex-grow overflow-y-auto p-6 md:p-8 space-y-8 md:space-y-10 print:overflow-visible">
          <section>
            <h3 className="text-[10px] font-black text-gett-yellow uppercase tracking-widest mb-3">Core Takeaway</h3>
            <p className="text-gett-darkGray dark:text-gray-100 leading-relaxed bg-orange-50/50 dark:bg-gett-yellow/5 p-5 md:p-8 rounded-2xl md:rounded-[2rem] border-2 border-dashed border-gett-yellow/20 text-base md:text-xl font-medium italic">
              "{summary.overallSummary}"
            </p>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
            <section>
              <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Themes</h3>
              <div className="space-y-2">
                {summary.mainThemes.map((theme, idx) => (
                  <div key={idx} className="flex items-center gap-3 bg-white dark:bg-gett-black border border-gray-100 dark:border-gray-800 p-3.5 rounded-xl shadow-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-gett-yellow shrink-0"></span>
                    <span className="text-xs md:text-sm font-bold tracking-tight">{theme}</span>
                  </div>
                ))}
              </div>
            </section>
            <section>
              <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Sentiment</h3>
              <div className="p-6 bg-gett-yellow text-white rounded-2xl md:rounded-[2rem] shadow-xl">
                <div className="text-xl md:text-2xl font-black tracking-tighter mb-1">{summary.sentiment}</div>
                <p className="text-xs text-white/80 leading-relaxed font-medium">{summary.sentimentAnalysis}</p>
              </div>
            </section>
          </div>

          <section>
            <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Action Plan</h3>
            <div className="grid grid-cols-1 gap-3">
              {summary.actionItems.map((item, idx) => (
                <div key={idx} className="flex items-center gap-4 bg-white dark:bg-gett-black border border-gett-gray dark:border-gray-800 p-4 rounded-xl">
                  <span className="shrink-0 w-6 h-6 md:w-8 md:h-8 rounded-lg md:rounded-xl bg-gett-yellow flex items-center justify-center text-[10px] font-black text-white">{idx + 1}</span>
                  <span className="font-bold text-xs md:text-sm">{item}</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="no-print px-6 py-6 md:px-8 md:py-8 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gett-cardDark flex flex-col sm:flex-row gap-3 flex-shrink-0">
          <button onClick={handleExportToDoc} disabled={exporting} className="flex-1 py-4 md:py-5 border-2 border-gett-yellow text-gett-yellow rounded-xl md:rounded-2xl font-black text-[10px] uppercase tracking-widest">
            {exporting ? '...' : 'Copy to GDocs'}
          </button>
          <button onClick={handleExportToPDF} className="flex-1 py-4 md:py-5 bg-gett-yellow text-white rounded-xl md:rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl">
            Export PDF
          </button>
        </div>
      </div>
    </div>
  );
};

export default SummaryModal;
