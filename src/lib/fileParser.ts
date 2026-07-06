import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export interface ParsedClause {
  chapter: string;
  clause_number: string;
  title: string;
  content: string;
}

export interface ParseResult {
  documentName: string;
  clauses: ParsedClause[];
  rawText: string;
}

export const parsePDF = async (file: File): Promise<ParseResult> => {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  
  let rawText = '';
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    rawText += textContent.items.map((item: any) => item.str).join('\n');
  }
  
  const clauses = parseTextToClauses(rawText, file.name);
  
  return {
    documentName: file.name.replace(/\.[^/.]+$/, ''),
    clauses,
    rawText,
  };
};

export const parseWord = async (file: File): Promise<ParseResult> => {
  const mammoth = await import('mammoth');
  const arrayBuffer = await file.arrayBuffer();
  
  const result = await mammoth.extractRawText({ arrayBuffer });
  const rawText = result.value;
  
  const clauses = parseTextToClauses(rawText, file.name);
  
  return {
    documentName: file.name.replace(/\.[^/.]+$/, ''),
    clauses,
    rawText,
  };
};

const parseTextToClauses = (text: string, fileName: string): ParsedClause[] => {
  const clauses: ParsedClause[] = [];
  
  const cleanedText = text.trim();
  
  if (cleanedText.length > 0) {
    clauses.push({
      chapter: '',
      clause_number: '',
      title: fileName.replace(/\.[^/.]+$/, ''),
      content: cleanedText,
    });
  }
  
  return clauses;
};

export const getFileExtension = (fileName: string): string => {
  return fileName.split('.').pop()?.toLowerCase() || '';
};

export const isSupportedFileType = (fileName: string): boolean => {
  const ext = getFileExtension(fileName);
  return ['pdf', 'doc', 'docx'].includes(ext);
};

export const getFileTypeName = (fileName: string): string => {
  const ext = getFileExtension(fileName);
  const types: Record<string, string> = {
    pdf: 'PDF文档',
    doc: 'Word文档',
    docx: 'Word文档',
  };
  return types[ext] || '未知文件';
};
