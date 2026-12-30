export type Dim = 'show' | 'social' | 'precision' | 'chill' | 'quirky' | 'power';

export type StyleId =
  | 'kpop'
  | 'jazz'
  | 'hiphop'
  | 'house'
  | 'popping'
  | 'locking'
  | 'waacking'
  | 'breaking'
  | 'urban'
  | 'krump';

export type TrackId = 'stage' | 'tech' | 'wild';

export type BucketId = 'spotlight' | 'groove' | 'precision' | 'wild';

export type Phase = 'open' | 'track' | 'world' | 'trait' | 'final' | 'bucket' | 'closer';

export interface Option {
  /** 选项文案 */
  text: string;
  /** 六维权重，0-3 */
  w?: Partial<Record<Dim, number>>;
  /** 舞种额外加分 */
  bonus?: Partial<Record<StyleId, number>>;
  /** 选中后的即时吐槽贴纸 */
  quip: string;
  /** 指定下一题（仅开场题 → 赛道题、赛道题 → 场景题） */
  next?: string;
}

export interface Question {
  id: string;
  phase: Phase;
  /** 题头小标签，如「名场面 · 户外拍摄」 */
  scene: string;
  text: string;
  /** 场景题/测写题/灵魂拷问对应的维度 */
  dim?: Dim;
  track?: TrackId;
  bucket?: BucketId;
  options: Option[];
}

export interface Answer {
  questionId: string;
  optionIndex: number;
}

export interface Style {
  id: StyleId;
  /** 英文名，如 K-POP */
  name: string;
  /** 中文名，如 韩舞 */
  cn: string;
  color: string;
  archetype: string;
  tagline: string;
  desc: string;
  why: string;
  keywords: [string, string, string];
  bgm: string;
  firstLesson: string;
  bucket: BucketId;
  target: Record<Dim, number>;
}
