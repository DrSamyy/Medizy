import React, { useState, useMemo, useCallback, useEffect, forwardRef, useImperativeHandle, useRef } from 'react';
import { Question, UserProfile, QuizSession } from '../types';
import { getQuizSession, saveQuizSession } from '../services/sessionManager';

interface QuizScreenProps {
  questions: Question[];
  onComplete: (score: number) => void;
  activeFileId: string;
  userProfile: UserProfile;
  onSaveAndQuit: (session: QuizSession) => void;
}

export interface QuizScreenHandle {
  getSession: () => QuizSession;
}

const GridIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
  </svg>
);


const QuizScreen = forwardRef<QuizScreenHandle, QuizScreenProps>(({ questions, onComplete, activeFileId, userProfile, onSaveAndQuit }, ref) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<(string | null)[]>(() => Array(questions.length).fill(null));
  const [isNavigatorOpen, setIsNavigatorOpen] = useState(false);

  const latestSessionState = useRef<QuizSession>();
  useEffect(() => {
    latestSessionState.current = {
      currentQuestionIndex,
      userAnswers,
    };
  });

  // Auto-save progress every 5 seconds
  useEffect(() => {
    const intervalId = setInterval(() => {
      if (latestSessionState.current) {
        saveQuizSession(userProfile, activeFileId, latestSessionState.current);
      }
    }, 5000);

    return () => {
      clearInterval(intervalId);
    };
  }, [userProfile, activeFileId]);

  useEffect(() => {
    if (activeFileId && userProfile) {
        const savedSession = getQuizSession(userProfile, activeFileId);
        if (savedSession) {
            setUserAnswers(savedSession.userAnswers);
            setCurrentQuestionIndex(savedSession.currentQuestionIndex);
        }
    }
  }, [activeFileId, userProfile]);

  useImperativeHandle(ref, () => ({
    getSession: (): QuizSession => ({
      currentQuestionIndex,
      userAnswers,
    }),
  }));

  const currentQuestion = questions[currentQuestionIndex];
  const selectedAnswerForThisQuestion = userAnswers[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === questions.length - 1;

  const getCorrectAnswerForIndex = useCallback((index: number): string => {
    const question = questions[index];
    if (!question) return '';
    const correctLetter = question.correctAnswer.toUpperCase().trim();
    if (correctLetter.length === 1 && correctLetter >= 'A' && correctLetter <= 'Z') {
        const correctIndex = correctLetter.charCodeAt(0) - 'A'.charCodeAt(0);
        if (correctIndex >= 0 && correctIndex < question.options.length) {
            return question.options[correctIndex];
        }
    }
    return question.correctAnswer;
  }, [questions]);

  const answerStats = useMemo(() => {
    let correct = 0;
    let incorrect = 0;

    userAnswers.forEach((userAnswer, index) => {
        if (userAnswer === null) return;
        
        const correctAnswerText = getCorrectAnswerForIndex(index);
        if (userAnswer === correctAnswerText) {
            correct++;
        } else {
            incorrect++;
        }
    });

    return { correct, incorrect };
  }, [userAnswers, questions, getCorrectAnswerForIndex]);

  const correctOptionText = useMemo(() => {
    if (!currentQuestion) return '';
    return getCorrectAnswerForIndex(currentQuestionIndex);
  }, [currentQuestion, currentQuestionIndex, getCorrectAnswerForIndex]);

  const handleAnswerSelect = (option: string) => {
    if (userAnswers[currentQuestionIndex] !== null) return;

    setUserAnswers(prevAnswers => {
      const newAnswers = [...prevAnswers];
      newAnswers[currentQuestionIndex] = option;
      return newAnswers;
    });
  };

  const handleNextOrFinishClick = () => {
    if (isLastQuestion) {
      handleFinishQuiz();
    } else {
      setCurrentQuestionIndex(prevIndex => prevIndex + 1);
    }
  };

  const handleFinishQuiz = () => {
    onComplete(answerStats.correct);
  };

  const handleSaveClick = () => {
    onSaveAndQuit({
      currentQuestionIndex,
      userAnswers,
    });
  };

  const getOptionStyle = (option: string): string => {
    if (!selectedAnswerForThisQuestion) {
      return 'bg-slate-700 hover:bg-slate-600';
    }

    const isCorrectAnswer = option === correctOptionText;
    const isSelectedAnswer = option === selectedAnswerForThisQuestion;

    if (isCorrectAnswer) {
      return 'bg-green-500/80 ring-2 ring-green-300 animate-correct-answer';
    }
    if (isSelectedAnswer && !isCorrectAnswer) {
      return 'bg-red-500/80 ring-2 ring-red-300 animate-incorrect-answer';
    }
    
    return 'bg-slate-700 opacity-50';
  };
  
  const baseButtonClasses = 'w-full p-4 rounded-lg text-left text-lg font-medium transition-all duration-300 transform focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-[rgb(var(--color-primary-light-rgb))]';
  const enabledButtonClasses = 'hover:scale-105';
  const disabledButtonClasses = 'cursor-not-allowed';

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col animate-fade-in">
      <div className="p-6 sm:p-8 bg-slate-800/50 rounded-2xl shadow-2xl border border-slate-700 backdrop-blur-lg mb-4">
        <div className="mb-6">
          <div className="flex justify-between items-start text-slate-300 mb-2">
            <div>
              <p className="font-bold text-lg">Question {currentQuestionIndex + 1} <span className="text-slate-400">of {questions.length}</span></p>
            </div>
            <button
                onClick={() => setIsNavigatorOpen(!isNavigatorOpen)}
                className="p-2 rounded-full text-slate-400 hover:bg-slate-700 hover:text-white transition-colors duration-200"
                aria-label="Toggle Question Navigator"
                title="Toggle Question Navigator"
            >
                <GridIcon />
            </button>
          </div>
          <div className="w-full bg-slate-700 rounded-full h-2.5 overflow-hidden flex">
            <div 
              className="bg-green-500 h-2.5 transition-all duration-500 ease-out" 
              style={{ width: `${(answerStats.correct / questions.length) * 100}%` }}
            ></div>
            <div 
              className="bg-red-500 h-2.5 transition-all duration-500 ease-out" 
              style={{ width: `${(answerStats.incorrect / questions.length) * 100}%` }}
            ></div>
          </div>
           <div className="flex justify-between text-sm mt-1.5 px-1">
              <span className="font-semibold text-green-400">Correct: {answerStats.correct}</span>
              <span className="font-semibold text-red-400">Incorrect: {answerStats.incorrect}</span>
          </div>
        </div>
        
        <div className="mb-8 min-h-[6rem] flex items-center justify-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-white text-center">
            {currentQuestion.question}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {currentQuestion.options.map((option, index) => (
            <button
              key={index}
              onClick={() => handleAnswerSelect(option)}
              disabled={selectedAnswerForThisQuestion !== null}
              className={`${baseButtonClasses} ${selectedAnswerForThisQuestion === null ? enabledButtonClasses : disabledButtonClasses} ${getOptionStyle(option)}`}
            >
              <span className="mr-3 font-bold">{String.fromCharCode(65 + index)}.</span>
              {option}
            </button>
          ))}
        </div>
        
        <div className="mt-8 text-center">
          {selectedAnswerForThisQuestion && (
            <button
              onClick={handleNextOrFinishClick}
              className="px-12 py-4 bg-[rgb(var(--color-primary-rgb))] text-[rgb(var(--color-text-on-primary-rgb))] font-bold rounded-full text-lg tracking-wide uppercase transform hover:bg-[rgb(var(--color-primary-light-rgb))] hover:scale-105 transition-all duration-300 animate-fade-in"
            >
              {isLastQuestion ? 'Finish Quiz' : 'Next Question'}
            </button>
          )}
        </div>
      </div>

      {isNavigatorOpen && (
        <div className="p-4 bg-slate-800/50 rounded-2xl shadow-2xl border border-slate-700 backdrop-blur-lg animate-fade-in">
            <h3 className="text-center text-slate-300 font-bold mb-3">Question Navigator</h3>
            <div className="flex flex-wrap justify-center gap-2">
                {questions.map((_, index) => {
                    const isActive = index === currentQuestionIndex;
                    const userAnswer = userAnswers[index];
                    const isAnswered = userAnswer !== null;
                    let navBtnClass = 'bg-slate-700 hover:bg-slate-600'; // Default for unanswered

                    if (isActive) {
                        navBtnClass = 'bg-[rgb(var(--color-primary-rgb))] ring-2 ring-[rgb(var(--color-primary-light-rgb))] text-[rgb(var(--color-text-on-primary-rgb))]';
                    } else if (isAnswered) {
                        const correctAnswer = getCorrectAnswerForIndex(index);
                        if (userAnswer === correctAnswer) {
                           navBtnClass = 'bg-green-500/80 hover:bg-green-500/100 text-white'; // Correct
                        } else {
                           navBtnClass = 'bg-red-500/80 hover:bg-red-500/100 text-white'; // Incorrect
                        }
                    }

                    return (
                        <button
                            key={index}
                            onClick={() => setCurrentQuestionIndex(index)}
                            className={`w-10 h-10 rounded-full font-bold transition-colors duration-200 flex items-center justify-center ${navBtnClass}`}
                        >
                            {index + 1}
                        </button>
                    );
                })}
            </div>
            <div className="text-center mt-6 flex flex-col sm:flex-row justify-center items-center gap-4">
              <button
                onClick={handleSaveClick}
                className="w-full sm:w-auto px-8 py-3 bg-slate-600 text-white font-bold rounded-full text-base tracking-wide uppercase transform hover:bg-slate-500 hover:scale-105 transition-all duration-300"
              >
                Save &amp; Quit
              </button>
              <button
                onClick={handleFinishQuiz}
                className="w-full sm:w-auto px-8 py-3 bg-red-600 text-white font-bold rounded-full text-base tracking-wide uppercase transform hover:bg-red-500 hover:scale-105 transition-all duration-300"
              >
                Finish Early
              </button>
            </div>
        </div>
      )}
    </div>
  );
});

export default QuizScreen;