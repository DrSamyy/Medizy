import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Question, GameState, UserProfile, StoredFile, QuizSession } from './types';
import QuizSetup from './components/QuizSetup';
import QuizScreen, { QuizScreenHandle } from './components/QuizScreen';
import QuizComplete from './components/QuizComplete';
import LoginScreen from './components/LoginScreen';
import ProfileSettings from './components/ProfileSettings';
import { saveQuizSession, clearQuizSession } from './services/sessionManager';

const HomeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
    </svg>
);

const LeaveQuizConfirmation: React.FC<{
  onSaveAndQuit: () => void;
  onLeave: () => void;
  onCancel: () => void;
}> = ({ onSaveAndQuit, onLeave, onCancel }) => (
  <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
    <div className="w-full max-w-md bg-slate-800/80 rounded-2xl shadow-2xl border border-slate-700 backdrop-blur-xl p-6 text-center">
      <h3 className="text-2xl font-bold text-white mb-2">Leave Quiz?</h3>
      <p className="text-slate-300 mb-6">
        Would you like to save your progress before leaving?
      </p>
      <div className="flex flex-col sm:flex-row justify-center gap-4">
        <button
          onClick={onLeave}
          className="px-8 py-3 bg-slate-600 text-white font-bold rounded-full text-base tracking-wide uppercase transform hover:bg-slate-500 hover:scale-105 transition-all duration-300"
        >
          Leave
        </button>
        <button
          onClick={onSaveAndQuit}
          className="px-8 py-3 bg-[rgb(var(--color-primary-rgb))] text-[rgb(var(--color-text-on-primary-rgb))] font-bold rounded-full text-base tracking-wide uppercase transform hover:bg-[rgb(var(--color-primary-light-rgb))] hover:scale-105 transition-all duration-300"
        >
          Save & Quit
        </button>
      </div>
      <button
        onClick={onCancel}
        className="mt-6 text-slate-400 hover:text-white transition-colors text-sm"
      >
        Cancel
      </button>
    </div>
  </div>
);

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.SETUP);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [score, setScore] = useState(0);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isProfileSettingsOpen, setIsProfileSettingsOpen] = useState(false);
  const [storedFiles, setStoredFiles] = useState<StoredFile[]>([]);
  const [activeFileId, setActiveFileId] = useState<string | null>(null);
  const [isLeaveConfirmOpen, setIsLeaveConfirmOpen] = useState(false);
  const quizScreenRef = useRef<QuizScreenHandle>(null);

  const getFilesKey = (profile: UserProfile | null) => profile ? `mediz-quiz-files-${profile.name}` : null;

  useEffect(() => {
    try {
      const savedProfileJSON = localStorage.getItem('mediz-user-profile');
      if (savedProfileJSON) {
        const profile: UserProfile = JSON.parse(savedProfileJSON);
        setUserProfile(profile);
        document.documentElement.className = `theme-${profile.theme || 'teal'}`;

        const filesKey = getFilesKey(profile);
        if (filesKey) {
            const savedFilesJSON = localStorage.getItem(filesKey);
            if (savedFilesJSON) {
                setStoredFiles(JSON.parse(savedFilesJSON));
            }
        }
      }
    } catch (e) {
      console.error("Failed to parse user profile or files:", e);
    }
  }, []);

  const handleLogin = (username: string) => {
    const newProfile: UserProfile = { name: username, theme: 'teal', avatar: undefined };
    localStorage.setItem('mediz-user-profile', JSON.stringify(newProfile));
    setUserProfile(newProfile);
    document.documentElement.className = `theme-teal`;
    
    const filesKey = getFilesKey(newProfile);
    if(filesKey) {
        const savedFilesJSON = localStorage.getItem(filesKey);
        setStoredFiles(savedFilesJSON ? JSON.parse(savedFilesJSON) : []);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('mediz-user-profile');
    setUserProfile(null);
    setStoredFiles([]);
    setGameState(GameState.SETUP);
  };

  const handleProfileUpdate = (updatedProfile: UserProfile) => {
    const oldFilesKey = getFilesKey(userProfile);
    const newFilesKey = getFilesKey(updatedProfile);

    // If username changed, migrate files
    if (oldFilesKey && newFilesKey && oldFilesKey !== newFilesKey) {
        const files = localStorage.getItem(oldFilesKey);
        if (files) {
            localStorage.setItem(newFilesKey, files);
            localStorage.removeItem(oldFilesKey);
        }
    }

    localStorage.setItem('mediz-user-profile', JSON.stringify(updatedProfile));
    setUserProfile(updatedProfile);
    document.documentElement.className = `theme-${updatedProfile.theme}`;
    setIsProfileSettingsOpen(false);
  };
  
  const updateStoredFiles = useCallback((newFiles: StoredFile[]) => {
      const filesKey = getFilesKey(userProfile);
      if (filesKey) {
          localStorage.setItem(filesKey, JSON.stringify(newFiles));
          setStoredFiles(newFiles);
      }
  }, [userProfile]);
  
  const handleFileDelete = (fileId: string) => {
      updateStoredFiles(storedFiles.filter(f => f.id !== fileId));
      if (userProfile) {
        clearQuizSession(userProfile, fileId);
      }
  }
  
  const handleFileUpdate = (fileId: string, updates: { name: string, subject: string }) => {
      const trimmedSubject = updates.subject.trim();
      updateStoredFiles(storedFiles.map(f => f.id === fileId ? { 
          ...f, 
          name: updates.name, 
          subject: trimmedSubject ? trimmedSubject : undefined 
      } : f));
  }

  const handleSaveAndStartNewQuiz = useCallback((
    fileData: { name: string; subject?: string; content: string; questionCount: number; }, 
    parsedQuestions: Question[]
  ) => {
    const newFile: StoredFile = {
        id: `${Date.now()}-${fileData.name}`,
        name: fileData.name,
        content: fileData.content,
        dateAdded: Date.now(),
        questionCount: fileData.questionCount,
        subject: fileData.subject,
        lastPlayed: Date.now(),
    };

    updateStoredFiles([...storedFiles, newFile]);

    setQuestions(parsedQuestions);
    setScore(0);
    setActiveFileId(newFile.id);
    setGameState(GameState.PLAYING);
  }, [storedFiles, updateStoredFiles]);

  const handleStartExistingQuiz = useCallback((parsedQuestions: Question[], fileId: string) => {
    const updatedFiles = storedFiles.map(f => 
        f.id === fileId ? { ...f, lastPlayed: Date.now() } : f
    );
    updateStoredFiles(updatedFiles);

    setQuestions(parsedQuestions);
    setScore(0);
    setActiveFileId(fileId);
    setGameState(GameState.PLAYING);
  }, [storedFiles, updateStoredFiles]);

  const handleQuizComplete = useCallback((finalScore: number) => {
    if (userProfile && activeFileId) {
        clearQuizSession(userProfile, activeFileId);
    }
    setScore(finalScore);
    setGameState(GameState.FINISHED);
    setActiveFileId(null);
  }, [userProfile, activeFileId]);

  const handlePlayAgain = useCallback(() => {
    setQuestions([]);
    setScore(0);
    setActiveFileId(null);
    setGameState(GameState.SETUP);
  }, []);

  const handleSaveAndQuit = useCallback((session: QuizSession) => {
    if (userProfile && activeFileId) {
        saveQuizSession(userProfile, activeFileId, session);
    }
    setQuestions([]);
    setScore(0);
    setActiveFileId(null);
    setGameState(GameState.SETUP);
  }, [userProfile, activeFileId]);

  const handleHomeClick = () => {
    if (gameState === GameState.PLAYING) {
      setIsLeaveConfirmOpen(true);
    } else if (gameState === GameState.FINISHED) {
      handlePlayAgain();
    }
  };

  const handleConfirmSaveAndQuit = () => {
    const session = quizScreenRef.current?.getSession();
    if (session) {
      handleSaveAndQuit(session);
    }
    setIsLeaveConfirmOpen(false);
  };

  const handleConfirmLeave = () => {
    if (userProfile && activeFileId) {
      clearQuizSession(userProfile, activeFileId);
    }
    handlePlayAgain();
    setIsLeaveConfirmOpen(false);
  };

  const renderContent = () => {
    if (!userProfile) {
      return <LoginScreen onLogin={handleLogin} />;
    }

    switch (gameState) {
      case GameState.PLAYING:
        return (
            <QuizScreen 
                ref={quizScreenRef}
                questions={questions} 
                onComplete={handleQuizComplete}
                activeFileId={activeFileId!}
                userProfile={userProfile}
                onSaveAndQuit={handleSaveAndQuit}
            />
        );
      case GameState.FINISHED:
        return <QuizComplete score={score} totalQuestions={questions.length} onPlayAgain={handlePlayAgain} />;
      case GameState.SETUP:
      default:
        return (
            <QuizSetup 
                onStartExistingQuiz={handleStartExistingQuiz}
                onSaveAndStartNewQuiz={handleSaveAndStartNewQuiz} 
                user={userProfile} 
                onLogout={handleLogout} 
                onOpenProfile={() => setIsProfileSettingsOpen(true)}
                storedFiles={storedFiles}
                onFileDelete={handleFileDelete}
                onFileUpdate={handleFileUpdate}
            />
        );
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(var(--color-primary-rgb),0.3),rgba(255,255,255,0))] transition-colors duration-500"></div>
      
      <div className="relative min-h-screen bg-transparent text-slate-100 flex flex-col items-center p-4">
        <header className="w-full max-w-4xl h-16 flex items-center shrink-0">
          {userProfile && (
            <button
              onClick={handleHomeClick}
              disabled={gameState === GameState.SETUP}
              className="p-3 bg-slate-800/50 border border-slate-700 rounded-full text-slate-300 hover:text-white hover:border-[rgb(var(--color-primary-rgb))] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Go to Home"
              title="Go to Home"
            >
              <HomeIcon />
            </button>
          )}
        </header>

        <main className="w-full max-w-4xl flex-1 flex flex-col items-center justify-center">
          {renderContent()}
        </main>
      </div>
      
      {userProfile && (
        <ProfileSettings
          isOpen={isProfileSettingsOpen}
          onClose={() => setIsProfileSettingsOpen(false)}
          userProfile={userProfile}
          onSave={handleProfileUpdate}
        />
      )}
      {isLeaveConfirmOpen && (
        <LeaveQuizConfirmation
          onSaveAndQuit={handleConfirmSaveAndQuit}
          onLeave={handleConfirmLeave}
          onCancel={() => setIsLeaveConfirmOpen(false)}
        />
      )}
    </>
  );
};

export default App;