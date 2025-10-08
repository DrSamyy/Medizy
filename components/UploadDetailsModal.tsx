import React, { useState, useEffect } from 'react';
import { Question } from '../types';

interface UploadDetailsModalProps {
  pendingUpload: {
    questions: Question[];
    name: string;
  };
  onConfirm: (details: { name: string; subject: string }) => void;
  onCancel: () => void;
}

const UploadDetailsModal: React.FC<UploadDetailsModalProps> = ({ pendingUpload, onConfirm, onCancel }) => {
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');

  useEffect(() => {
    // Set initial name from file, removing extension
    setName(pendingUpload.name.replace(/\.(csv|xlsx)$/i, ''));
    setSubject(''); // Reset subject for each new upload
  }, [pendingUpload]);

  const handleConfirm = () => {
    if (name.trim()) {
      onConfirm({ name: name.trim(), subject: subject.trim() });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
        handleConfirm();
    }
  };

  return (
    <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in"
        onClick={onCancel}
    >
      <div 
        className="w-full max-w-md bg-slate-800/80 rounded-2xl shadow-2xl border border-slate-700 backdrop-blur-xl flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-5 border-b border-slate-700">
            <h2 className="text-xl font-bold text-white text-center">New Quiz Details</h2>
        </div>
        <div className="p-6 space-y-6">
          <div className="text-center">
            <p className="text-lg text-slate-300">
                Successfully parsed <span className="font-bold text-white">{pendingUpload.questions.length}</span> questions.
            </p>
            <p className="text-sm text-slate-400">Please confirm the details below before starting.</p>
          </div>
          
          <div>
            <label htmlFor="quiz-name" className="block text-sm font-medium text-slate-300 mb-2">Quiz Name</label>
            <input
                id="quiz-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={handleKeyDown}
                className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[rgb(var(--color-primary-light-rgb))] transition-all"
                autoFocus
            />
          </div>

          <div>
            <label htmlFor="quiz-subject" className="block text-sm font-medium text-slate-300 mb-2">Subject (optional)</label>
            <input
                id="quiz-subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="e.g., Anatomy, Pharmacology"
                className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[rgb(var(--color-primary-light-rgb))] transition-all"
            />
          </div>

        </div>
        
        <div className="p-4 border-t border-slate-700 flex justify-end gap-3">
            <button
                onClick={onCancel}
                className="px-6 py-2 bg-slate-700 text-white font-bold rounded-full text-base transform hover:bg-slate-600 transition-colors duration-200"
            >
                Cancel
            </button>
            <button
                onClick={handleConfirm}
                disabled={!name.trim()}
                className="px-8 py-2 bg-[rgb(var(--color-primary-rgb))] text-[rgb(var(--color-text-on-primary-rgb))] font-bold rounded-full text-base transform hover:bg-[rgb(var(--color-primary-light-rgb))] transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                Save & Start
            </button>
        </div>
      </div>
    </div>
  );
};

export default UploadDetailsModal;
