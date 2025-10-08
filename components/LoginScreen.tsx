import React, { useState } from 'react';

interface LoginScreenProps {
  onLogin: (username: string) => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim()) {
      onLogin(username.trim());
    }
  };

  return (
    <div className="w-full max-w-md mx-auto p-6 sm:p-8 bg-slate-800/50 rounded-2xl shadow-2xl border border-slate-700 backdrop-blur-lg animate-fade-in">
      <div className="text-center mb-8">
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white">Welcome to Mediz</h1>
        <p className="text-slate-400 mt-2 text-base sm:text-lg">Please enter your name to continue.</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="mb-6">
          <label htmlFor="username" className="sr-only">Your Name</label>
          <input
            id="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter your name"
            className="w-full px-5 py-4 bg-slate-700/50 border border-slate-600 rounded-full text-white text-center text-lg placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[rgb(var(--color-primary-light-rgb))] focus:border-[rgb(var(--color-primary-light-rgb))] transition-all duration-300"
            autoFocus
          />
        </div>

        <div className="flex justify-center">
          <button
            type="submit"
            disabled={!username.trim()}
            className="w-full sm:w-auto px-12 py-4 bg-[rgb(var(--color-primary-rgb))] text-[rgb(var(--color-text-on-primary-rgb))] font-bold rounded-full text-lg sm:text-xl tracking-wide uppercase transform hover:bg-[rgb(var(--color-primary-light-rgb))] hover:scale-105 transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed disabled:scale-100 shadow-lg"
            style={{ boxShadow: 'var(--shadow-primary)' }}
          >
            Continue
          </button>
        </div>
      </form>
    </div>
  );
};

export default LoginScreen;
