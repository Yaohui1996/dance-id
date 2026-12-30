import { QUESTIONS_BY_ID } from '../data/questions';
import type { Answer } from '../data/types';
import { TOTAL_ROUNDS } from './engine';

const LAST_KEY = 'dance-id:last-answers:v1';
const PROGRESS_KEY = 'dance-id:progress:v1';

function isValidAnswers(data: unknown, minLen: number, maxLen: number): data is Answer[] {
  if (!Array.isArray(data)) return false;
  if (data.length < minLen || data.length > maxLen) return false;
  return data.every(
    (item) =>
      typeof item === 'object' &&
      item !== null &&
      typeof (item as Answer).questionId === 'string' &&
      typeof (item as Answer).optionIndex === 'number' &&
      Boolean(QUESTIONS_BY_ID[(item as Answer).questionId]) &&
      Number.isInteger((item as Answer).optionIndex) &&
      (item as Answer).optionIndex >= 0 &&
      (item as Answer).optionIndex < QUESTIONS_BY_ID[(item as Answer).questionId].options.length,
  );
}

function normalize(list: Answer[]): Answer[] {
  return list.map(({ questionId, optionIndex }) => ({ questionId, optionIndex }));
}

/** 读取上一次完成的作答记录；损坏或不完整时返回 null */
export function loadSavedAnswers(): Answer[] | null {
  try {
    const raw = localStorage.getItem(LAST_KEY);
    if (!raw) return null;
    const data: unknown = JSON.parse(raw);
    if (!isValidAnswers(data, TOTAL_ROUNDS, TOTAL_ROUNDS)) return null;
    return normalize(data);
  } catch {
    return null;
  }
}

export function saveAnswers(answers: Answer[]): void {
  try {
    localStorage.setItem(LAST_KEY, JSON.stringify(answers));
  } catch {
    // 隐私模式或存储已满时忽略
  }
}

/** 读取本次会话里未答完的进度（刷新页面可续答） */
export function loadProgress(): Answer[] | null {
  try {
    const raw = sessionStorage.getItem(PROGRESS_KEY);
    if (!raw) return null;
    const data: unknown = JSON.parse(raw);
    if (!isValidAnswers(data, 1, TOTAL_ROUNDS - 1)) return null;
    return normalize(data);
  } catch {
    return null;
  }
}

export function saveProgress(answers: Answer[]): void {
  try {
    if (answers.length === 0) sessionStorage.removeItem(PROGRESS_KEY);
    else sessionStorage.setItem(PROGRESS_KEY, JSON.stringify(answers));
  } catch {
    // 忽略
  }
}

export function clearProgress(): void {
  try {
    sessionStorage.removeItem(PROGRESS_KEY);
  } catch {
    // 忽略
  }
}
