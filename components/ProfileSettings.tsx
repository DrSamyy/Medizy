import React, { useState, useRef } from 'react';
import { UserProfile, Theme } from '../types';

interface ProfileSettingsProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
  onSave: (updatedProfile: UserProfile) => void;
}

const THEMES: { name: Theme; color: string }[] = [
  { name: 'teal', color: 'bg-teal-500' },
  { name: 'rose', color: 'bg-rose-500' },
  { name: 'sky', color: 'bg-sky-500' },
  { name: 'violet', color: 'bg-violet-500' },
];

const UserIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-full w-full text-slate-500" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
    </svg>
)

const ProfileSettings: React.FC<ProfileSettingsProps> = ({ isOpen, onClose, userProfile, onSave }) => {
  const [avatar, setAvatar] = useState<string | undefined>(userProfile.avatar);
  const [theme, setTheme] = useState<Theme>(userProfile.theme);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setAvatar(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    onSave({ ...userProfile, avatar, theme });
  };

  return (
    <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in"
        onClick={onClose}
    >
      <div 
        className="w-full max-w-md bg-slate-800/80 rounded-2xl shadow-2xl border border-slate-700 backdrop-blur-xl flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-5 border-b border-slate-700">
            <h2 className="text-xl font-bold text-white text-center">Profile Settings</h2>
        </div>
        <div className="p-6 space-y-6">
          
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Profile Picture</label>
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-full bg-slate-700 overflow-hidden flex-shrink-0">
                 {avatar ? <img src={avatar} alt="Avatar preview" className="w-full h-full object-cover" /> : <UserIcon />}
              </div>
              <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                onChange={handleAvatarChange}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 bg-slate-700 text-white font-bold rounded-full text-sm transform hover:bg-slate-600 transition-colors duration-200"
              >
                Upload Image
              </button>
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Theme Color</label>
            <div className="flex items-center gap-4">
              {THEMES.map((t) => (
                <button
                  key={t.name}
                  onClick={() => setTheme(t.name)}
                  className={`w-10 h-10 rounded-full ${t.color} transition-transform transform hover:scale-110 ${theme === t.name ? 'ring-2 ring-offset-2 ring-offset-slate-800 ring-white' : ''}`}
                  aria-label={`Select ${t.name} theme`}
                />
              ))}
            </div>
          </div>
        </div>
        
        <div className="p-4 border-t border-slate-700 flex justify-end gap-3">
            <button
                onClick={onClose}
                className="px-6 py-2 bg-slate-700 text-white font-bold rounded-full text-base transform hover:bg-slate-600 transition-colors duration-200"
            >
                Cancel
            </button>
            <button
                onClick={handleSave}
                className="px-8 py-2 bg-[rgb(var(--color-primary-rgb))] text-[rgb(var(--color-text-on-primary-rgb))] font-bold rounded-full text-base transform hover:bg-[rgb(var(--color-primary-light-rgb))] transition-colors duration-200"
            >
                Save
            </button>
        </div>
      </div>
    </div>
  );
};

export default ProfileSettings;
