import { QUESTIONS_BY_ID } from '../data/questions';
import type { Answer } from '../data/types';
import { TOTAL_ROUNDS } from './engine';

const KEY = 'dance-id:last-answers:v1';

/** 读取上一次完成的作答记录；损坏或不完整时返回 null */
export function loadSavedAnswers(): Answer[] | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data) || data.length !== TOTAL_ROUNDS) return null;
    const valid = data.every(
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
    if (!valid) return null;
    return (data as Answer[]).map(({ questionId, optionIndex }) => ({ questionId, optionIndex }));
  } catch {
    return null;
  }
}

export function saveAnswers(answers: Answer[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(answers));
  } catch {
    // 隐私模式或存储已满时忽略
  }
}
