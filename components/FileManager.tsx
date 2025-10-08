import React, { useState, useMemo } from 'react';
import { StoredFile } from '../types';

interface FileManagerProps {
  isOpen: boolean;
  onClose: () => void;
  files: StoredFile[];
  onUseFile: (file: StoredFile) => void;
  onDeleteFile: (fileId: string) => void;
  onFileUpdate: (fileId: string, updates: { name: string; subject: string }) => void;
}

type SortKey = 'name' | 'dateAdded';
type SortDirection = 'asc' | 'desc';

const FileIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-slate-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>;
const EditIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L15.232 5.232z" /></svg>;
const DeleteIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>;
const CheckIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>;
const XIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>;

const FileManager: React.FC<FileManagerProps> = ({ isOpen, onClose, files, onUseFile, onDeleteFile, onFileUpdate }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('dateAdded');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [editingFileId, setEditingFileId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [editingSubject, setEditingSubject] = useState('');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');

  const uniqueSubjects = useMemo(() => {
    const subjects = new Set<string>();
    files.forEach(file => {
        if (file.subject) subjects.add(file.subject);
    });
    return Array.from(subjects).sort();
  }, [files]);

  const filteredAndSortedFiles = useMemo(() => {
    return [...files]
      .filter(file => {
        const nameMatch = file.name.toLowerCase().includes(searchTerm.toLowerCase());
        const subjectMatch = subjectFilter === 'all' || file.subject === subjectFilter;
        return nameMatch && subjectMatch;
      })
      .sort((a, b) => {
        if (sortKey === 'name') {
          return sortDirection === 'asc' ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name);
        } else { // dateAdded
          return sortDirection === 'asc' ? a.dateAdded - b.dateAdded : b.dateAdded - a.dateAdded;
        }
      });
  }, [files, searchTerm, sortKey, sortDirection, subjectFilter]);

  const handleStartEdit = (file: StoredFile) => {
    setEditingFileId(file.id);
    setEditingName(file.name);
    setEditingSubject(file.subject || '');
  };

  const handleCancelEdit = () => {
    setEditingFileId(null);
    setEditingName('');
    setEditingSubject('');
  };

  const handleConfirmEdit = () => {
    if (editingFileId && editingName.trim()) {
      onFileUpdate(editingFileId, { name: editingName.trim(), subject: editingSubject.trim() });
    }
    handleCancelEdit();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in" onClick={onClose}>
      <div className="w-full max-w-3xl h-[80vh] bg-slate-800/80 rounded-2xl shadow-2xl border border-slate-700 backdrop-blur-xl flex flex-col" onClick={e => e.stopPropagation()}>
        <header className="p-4 border-b border-slate-700">
          <h2 className="text-xl font-bold text-white text-center">Saved Quizzes</h2>
        </header>

        <div className="p-3 border-b border-slate-700 grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            type="search"
            placeholder="Search files..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-full text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[rgb(var(--color-primary-light-rgb))] transition-all md:col-span-2"
          />
          <div className="grid grid-cols-2 gap-2">
            <select
                value={subjectFilter}
                onChange={e => setSubjectFilter(e.target.value)}
                className="bg-slate-700 border border-slate-600 rounded-full text-white text-sm px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-[rgb(var(--color-primary-light-rgb))] w-full"
            >
                <option value="all">All Subjects</option>
                {uniqueSubjects.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <select
                value={`${sortKey}-${sortDirection}`}
                onChange={e => {
                    const [key, dir] = e.target.value.split('-') as [SortKey, SortDirection];
                    setSortKey(key);
                    setSortDirection(dir);
                }}
                className="bg-slate-700 border border-slate-600 rounded-full text-white text-sm px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-[rgb(var(--color-primary-light-rgb))] w-full"
            >
                <option value="dateAdded-desc">Newest</option>
                <option value="dateAdded-asc">Oldest</option>
                <option value="name-asc">Name A-Z</option>
                <option value="name-desc">Name Z-A</option>
            </select>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          {filteredAndSortedFiles.length > 0 ? (
            <ul className="space-y-2">
              {filteredAndSortedFiles.map(file => (
                <li key={file.id} className="bg-slate-700/50 rounded-lg p-3 flex items-center gap-4 hover:bg-slate-700/80 transition-colors duration-200">
                  <FileIcon />
                  <div className="flex-1 min-w-0">
                    {editingFileId === file.id ? (
                      <div className="flex flex-col gap-2">
                        <input
                            type="text"
                            value={editingName}
                            onChange={e => setEditingName(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && handleConfirmEdit()}
                            className="w-full bg-slate-600 text-white rounded px-2 py-1 text-base font-semibold focus:outline-none focus:ring-1 focus:ring-[rgb(var(--color-primary-light-rgb))]"
                            autoFocus
                        />
                        <input
                            type="text"
                            placeholder="Subject (e.g. Anatomy)"
                            value={editingSubject}
                            onChange={e => setEditingSubject(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && handleConfirmEdit()}
                            className="w-full bg-slate-600 text-white rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-[rgb(var(--color-primary-light-rgb))]"
                        />
                      </div>
                    ) : (
                      <>
                        <p className="font-semibold text-white truncate">{file.name}</p>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                            <p className="text-xs text-slate-400">
                                {file.questionCount} Qs • {new Date(file.dateAdded).toLocaleDateString()}
                            </p>
                            {file.subject && (
                                <span className="text-xs bg-[rgb(var(--color-primary-rgb))] bg-opacity-30 text-[rgb(var(--color-primary-light-rgb))] px-2 py-0.5 rounded-full font-medium">
                                    {file.subject}
                                </span>
                            )}
                        </div>
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    {editingFileId === file.id ? (
                        <>
                            <button onClick={handleConfirmEdit} title="Save Changes" className="p-2 text-green-400 hover:bg-slate-600 rounded-full transition-colors"><CheckIcon /></button>
                            <button onClick={handleCancelEdit} title="Cancel" className="p-2 text-red-400 hover:bg-slate-600 rounded-full transition-colors"><XIcon /></button>
                        </>
                    ) : (
                        <>
                            <button onClick={() => onUseFile(file)} className="px-4 py-1.5 bg-[rgb(var(--color-primary-rgb))] text-[rgb(var(--color-text-on-primary-rgb))] font-bold rounded-full text-sm hover:bg-[rgb(var(--color-primary-light-rgb))] transition-all duration-200 transform hover:scale-105">Use</button>
                            <button onClick={() => handleStartEdit(file)} title="Edit" className="p-2 text-slate-400 hover:text-white hover:bg-slate-600 rounded-full transition-colors"><EditIcon /></button>
                            <button onClick={() => onDeleteFile(file.id)} title="Delete" className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-600 rounded-full transition-colors"><DeleteIcon /></button>
                        </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-center py-16 flex flex-col items-center">
              <svg className="w-16 h-16 text-slate-600 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M9 13h6m-3-3v6m-9 1V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" /></svg>
              <p className="text-slate-400 font-semibold">No saved files found.</p>
              {searchTerm && <p className="text-slate-500 text-sm mt-1">Try adjusting your search or filter.</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FileManager;
