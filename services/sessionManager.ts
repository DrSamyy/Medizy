import { UserProfile, QuizSession } from '../types';

const getSessionKey = (profile: UserProfile, fileId: string): string => {
  return `mediz-session-${profile.name}-${fileId}`;
};

export const saveQuizSession = (profile: UserProfile, fileId: string, session: QuizSession): void => {
  if (!profile || !fileId) return;
  try {
    const key = getSessionKey(profile, fileId);
    localStorage.setItem(key, JSON.stringify(session));
  } catch (e) {
    console.error("Failed to save quiz session:", e);
  }
};

export const getQuizSession = (profile: UserProfile, fileId: string): QuizSession | null => {
  if (!profile || !fileId) return null;
  try {
    const key = getSessionKey(profile, fileId);
    const sessionJSON = localStorage.getItem(key);
    return sessionJSON ? JSON.parse(sessionJSON) : null;
  } catch (e) {
    console.error("Failed to retrieve quiz session:", e);
    return null;
  }
};

export const clearQuizSession = (profile: UserProfile, fileId: string): void => {
  if (!profile || !fileId) return;
  try {
    const key = getSessionKey(profile, fileId);
    localStorage.removeItem(key);
  } catch (e) {
    console.error("Failed to clear quiz session:", e);
  }
};
