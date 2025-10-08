import { Question } from '../types';
import * as XLSX from 'xlsx';

const dataURLtoBinaryString = (dataUrl: string): string => {
    // A data URL is "data:[<mediatype>][;base64],<data>"
    const base64 = dataUrl.substring(dataUrl.indexOf(',') + 1);
    try {
        return atob(base64);
    } catch (e) {
        console.error("Failed to decode base64 string:", e);
        return ''; // return empty string on failure
    }
};


export const parseQuizFileContent = (content: string, fileName: string): Question[] | null => {
  try {
    let binaryString: string;

    // Check if content is a Data URL (new format) or raw string (legacy format)
    if (content.startsWith('data:')) {
        binaryString = dataURLtoBinaryString(content);
    } else {
        // Legacy data. This might be problematic for XLSX files but we keep it for backward compatibility.
        binaryString = content;
    }
    
    if (!binaryString) {
        return null; // Decoding failed
    }

    let csvData: string;
    if (fileName.toLowerCase().endsWith('.xlsx')) {
        const workbook = XLSX.read(binaryString, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        csvData = XLSX.utils.sheet_to_csv(worksheet);
    } else {
        // For CSV files, the binary string is the actual content
        csvData = binaryString;
    }
    
    const lines = csvData.trim().split('\n');
    const questions: Question[] = [];

    // Skip header row if it exists
    const startIndex = lines[0] && lines[0].toLowerCase().includes('question') ? 1 : 0;

    for (let i = startIndex; i < lines.length; i++) {
      const line = lines[i];
      if (line.trim() === '') continue;

      const parts = line.match(/(".*?"|[^",]+)(?=\s*,|\s*$)/g) || [];
      const cleanedParts = parts.map(part => part.replace(/^"|"$/g, '').trim());

      if (cleanedParts.length >= 6) { // Allow for more columns, but require at least 6
        const [question, optA, optB, optC, optD, correctAnswer] = cleanedParts;
        questions.push({
          question,
          options: [optA, optB, optC, optD].filter(opt => opt), // Filter out empty options
          correctAnswer,
        });
      }
    }
    
    return questions.length > 0 ? questions : null;
  } catch (error) {
    console.error("Failed to parse file:", error);
    return null;
  }
};