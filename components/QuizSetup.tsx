import React, { useState, useMemo } from 'react';
import { Question, UserProfile, StoredFile } from '../types';
import { parseQuizFileContent } from '../services/parser';
import { getQuizSession, clearQuizSession } from '../services/sessionManager';
import FileManager from './FileManager';
import UploadDetailsModal from './UploadDetailsModal';

interface QuizSetupProps {
  onStartExistingQuiz: (questions: Question[], fileId: string) => void;
  onSaveAndStartNewQuiz: (
    fileData: { name: string; subject?: string; content: string; questionCount: number }, 
    parsedQuestions: Question[]
  ) => void;
  user: UserProfile;
  onLogout: () => void;
  onOpenProfile: () => void;
  storedFiles: StoredFile[];
  onFileDelete: (fileId: string) => void;
  onFileUpdate: (fileId: string, updates: { name: string; subject: string }) => void;
}

const UserIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-full w-full text-slate-500" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
    </svg>
);

const LogoutIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
    </svg>
);

const UploadIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-slate-500 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
    </svg>
);

const QuizSetup: React.FC<QuizSetupProps> = ({ onStartExistingQuiz, onSaveAndStartNewQuiz, user, onLogout, onOpenProfile, storedFiles, onFileDelete, onFileUpdate }) => {
  const [error, setError] = useState<string | null>(null);
  const [isFileManagerOpen, setIsFileManagerOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [resumeConfirmFile, setResumeConfirmFile] = useState<StoredFile | null>(null);
  const [pendingUpload, setPendingUpload] = useState<{ questions: Question[]; content: string; name: string; } | null>(null);

  const recentFiles = useMemo(() => {
    return [...storedFiles]
      .filter(file => typeof file.lastPlayed === 'number')
      .sort((a, b) => b.lastPlayed! - a.lastPlayed!)
      .slice(0, 3);
  }, [storedFiles]);

  const startQuizFromFile = (file: StoredFile) => {
    setError(null);
    const parsedQuestions = parseQuizFileContent(file.content, file.name);
    if (parsedQuestions && parsedQuestions.length > 0) {
      onStartExistingQuiz(parsedQuestions, file.id);
      return true;
    } else {
      setError('Failed to parse file. Please check format. Required columns: question, option_a, option_b, option_c, option_d, correct_answer');
      return false;
    }
  };

  const handleUseFile = (file: StoredFile) => {
    const session = getQuizSession(user, file.id);
    if (session) {
        setResumeConfirmFile(file);
    } else {
        startQuizFromFile(file);
    }
    setIsFileManagerOpen(false);
  };

  const handleResumeConfirm = (resume: boolean) => {
    if (!resumeConfirmFile) return;
    if (!resume) { // Start over
        clearQuizSession(user, resumeConfirmFile.id);
    }
    startQuizFromFile(resumeConfirmFile);
    setResumeConfirmFile(null);
  };

  const handleFileRead = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      const parsed = parseQuizFileContent(content, file.name);
      if (parsed && parsed.length > 0) {
        setError(null);
        setPendingUpload({
          questions: parsed,
          content: content,
          name: file.name,
        });
      } else {
         setError('Failed to parse file. Please check format. Required columns: question, option_a, option_b, option_c, option_d, correct_answer');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleConfirmUpload = ({ name, subject }: { name: string; subject: string }) => {
    if (!pendingUpload) return;

    const fileData = {
        name,
        subject: subject || undefined,
        content: pendingUpload.content,
        questionCount: pendingUpload.questions.length,
    };
    
    onSaveAndStartNewQuiz(fileData, pendingUpload.questions);
    setPendingUpload(null);
  };

  const handleCancelUpload = () => {
    setPendingUpload(null);
  };
  
  const handleFileSelect = (file: File | null) => {
    if (file) {
        handleFileRead(file);
    }
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => { e.preventDefault(); e.stopPropagation(); setIsDragging(true); };
  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => { e.preventDefault(); e.stopPropagation(); setIsDragging(false); };
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => { e.preventDefault(); e.stopPropagation(); };
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files?.[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  return (
    <>
    <div className="w-full max-w-2xl mx-auto animate-fade-in">
        <header className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
                <button onClick={onOpenProfile} className="w-14 h-14 rounded-full bg-slate-700 overflow-hidden ring-2 ring-offset-2 ring-offset-slate-900 ring-slate-600 hover:ring-[rgb(var(--color-primary-rgb))] transition-all duration-300">
                    {user.avatar ? <img src={user.avatar} alt="User Avatar" className="w-full h-full object-cover" /> : <UserIcon />}
                </button>
                <div>
                    <p className="text-slate-400 text-sm">Welcome back,</p>
                    <h1 className="text-2xl font-bold text-white">{user.name}</h1>
                </div>
            </div>
             <button onClick={onLogout} title="Logout" className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-slate-300 font-semibold rounded-full text-sm hover:bg-slate-700 hover:text-white transition-colors duration-200">
                <LogoutIcon />
                <span>Logout</span>
            </button>
        </header>

      <div className="p-6 sm:p-8 bg-slate-800/50 rounded-2xl shadow-2xl border border-slate-700 backdrop-blur-lg">
        <div className="text-center mb-6">
          <h2 className="text-3xl font-bold text-white">Start a New Quiz</h2>
          <p className="text-slate-400 mt-2">Upload a quiz file or choose from your saved quizzes.</p>
        </div>
        
        <div 
          onDragEnter={handleDragEnter} onDragLeave={handleDragLeave} onDragOver={handleDragOver} onDrop={handleDrop}
          className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors duration-300 ${isDragging ? 'border-[rgb(var(--color-primary-rgb))] bg-slate-800' : 'border-slate-600 hover:border-slate-500'}`}
        >
          <input type="file" id="file-upload" className="hidden" onChange={(e) => handleFileSelect(e.target.files?.[0] || null)} accept=".csv,.xlsx" />
          <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center">
            <UploadIcon />
            <p className="text-slate-300 mb-1"><span className="font-semibold text-[rgb(var(--color-primary-light-rgb))]">Click to upload</span> or drag and drop</p>
            <p className="text-xs text-slate-400">CSV or XLSX files</p>
          </label>
        </div>

        <div className="my-8">
            <h3 className="text-xl font-bold text-white text-center mb-4">Recent Quizzes</h3>
            {recentFiles.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {recentFiles.map(file => (
                        <button 
                            key={file.id} 
                            onClick={() => handleUseFile(file)}
                            className="p-4 bg-slate-700/50 rounded-lg text-left hover:bg-slate-700 hover:ring-2 hover:ring-[rgb(var(--color-primary-rgb))] transition-all duration-200 flex flex-col justify-between"
                        >
                            <div>
                                <p className="font-semibold text-white truncate leading-tight">{file.name}</p>
                                <p className="text-sm text-slate-400 mt-1">{file.questionCount} questions</p>
                            </div>
                            {file.subject && (
                                <span className="mt-2 inline-block text-xs bg-[rgb(var(--color-primary-rgb))] bg-opacity-30 text-[rgb(var(--color-primary-light-rgb))] px-2 py-0.5 rounded-full font-medium self-start">
                                    {file.subject}
                                </span>
                            )}
                        </button>
                    ))}
                </div>
            ) : (
                <div className="text-center py-4 px-6 bg-slate-700/30 rounded-lg">
                    <p className="text-slate-400">Your recently played quizzes will appear here.</p>
                </div>
            )}
        </div>

        <div className="relative flex items-center">
          <div className="flex-grow border-t border-slate-600"></div>
          <span className="flex-shrink mx-4 text-slate-400 font-semibold">OR</span>
          <div className="flex-grow border-t border-slate-600"></div>
        </div>

        <div className="text-center mt-5">
            <button
                onClick={() => setIsFileManagerOpen(true)}
                className="w-full py-4 bg-[rgb(var(--color-primary-rgb))] text-[rgb(var(--color-text-on-primary-rgb))] font-bold rounded-full text-lg tracking-wide uppercase transform hover:bg-[rgb(var(--color-primary-light-rgb))] hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
            >
                Manage Saved Quizzes
            </button>
        </div>
        
        {error && <p className="mt-4 text-center text-red-400 bg-red-900/30 p-3 rounded-lg">{error}</p>}
      </div>
    </div>
    <FileManager 
        isOpen={isFileManagerOpen}
        onClose={() => setIsFileManagerOpen(false)}
        files={storedFiles}
        onUseFile={handleUseFile}
        onDeleteFile={onFileDelete}
        onFileUpdate={onFileUpdate}
    />
    {resumeConfirmFile && (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
        <div className="w-full max-w-md bg-slate-800/80 rounded-2xl shadow-2xl border border-slate-700 backdrop-blur-xl p-6 text-center">
            <h3 className="text-2xl font-bold text-white mb-2">Resume Quiz?</h3>
            <p className="text-slate-300 mb-6">
                You have a saved session for <span className="font-semibold text-white">{resumeConfirmFile.name}</span>.
                <br/>Would you like to continue where you left off?
            </p>
            <div className="flex justify-center gap-4">
                <button
                    onClick={() => handleResumeConfirm(false)}
                    className="px-8 py-3 bg-slate-600 text-white font-bold rounded-full text-base tracking-wide uppercase transform hover:bg-slate-500 hover:scale-105 transition-all duration-300"
                >
                    Start Over
                </button>
                <button
                    onClick={() => handleResumeConfirm(true)}
                    className="px-8 py-3 bg-[rgb(var(--color-primary-rgb))] text-[rgb(var(--color-text-on-primary-rgb))] font-bold rounded-full text-base tracking-wide uppercase transform hover:bg-[rgb(var(--color-primary-light-rgb))] hover:scale-105 transition-all duration-300"
                >
                    Resume
                </button>
            </div>
        </div>
      </div>
    )}
    {pendingUpload && (
      <UploadDetailsModal 
        pendingUpload={{ questions: pendingUpload.questions, name: pendingUpload.name }}
        onConfirm={handleConfirmUpload}
        onCancel={handleCancelUpload}
      />
    )}
    </>
  );
};

export default QuizSetup;