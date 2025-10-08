import React from 'react';

interface QuizCompleteProps {
  score: number;
  totalQuestions: number;
  onPlayAgain: () => void;
}

const QuizComplete: React.FC<QuizCompleteProps> = ({ score, totalQuestions, onPlayAgain }) => {
  const percentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;

  let message = '';
  if (percentage >= 90) {
    message = "Excellent work! You're a quiz master!";
  } else if (percentage >= 70) {
    message = "Great job! You know your stuff.";
  } else if (percentage >= 50) {
    message = "Not bad! A little more practice and you'll be an expert.";
  } else {
    message = "Keep trying! Every quiz is a learning opportunity.";
  }

  return (
    <div className="w-full max-w-2xl mx-auto p-6 sm:p-8 bg-slate-800/50 rounded-2xl shadow-2xl border border-slate-700 backdrop-blur-lg text-center animate-fade-in">
      <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">Quiz Complete!</h1>
      <p className="text-slate-300 text-base sm:text-lg mb-6">{message}</p>
      
      <div className="bg-slate-900/50 p-6 rounded-lg border border-slate-700 mb-8 inline-block">
        <p className="text-slate-400 text-lg sm:text-xl">Your Final Score</p>
        <p className="text-5xl sm:text-6xl font-bold text-[rgb(var(--color-primary-light-rgb))] my-2">
          {score} <span className="text-2xl sm:text-3xl text-slate-400">/ {totalQuestions}</span>
        </p>
        <p className="text-xl sm:text-2xl font-semibold text-white">{percentage}%</p>
      </div>

      <div className="mt-2">
        <button
          onClick={onPlayAgain}
          className="px-12 py-4 bg-[rgb(var(--color-primary-rgb))] text-[rgb(var(--color-text-on-primary-rgb))] font-bold rounded-full text-lg sm:text-xl tracking-wide uppercase transform hover:bg-[rgb(var(--color-primary-light-rgb))] hover:scale-105 transition-all duration-300 shadow-lg"
          style={{ boxShadow: 'var(--shadow-primary)' }}
        >
          Play Again
        </button>
      </div>
    </div>
  );
};

export default QuizComplete;
