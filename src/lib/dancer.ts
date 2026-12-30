import dancerA from '../assets/dancer-a.webp';
import dancerB from '../assets/dancer-b.webp';
import type { BucketId } from '../data/types';

/** 律动/聚光灯系用 A 位舞者，技术流/地板系用 B 位舞者，结果页与海报按舞种系轮换主视觉 */
export function dancerForBucket(bucket: BucketId): string {
  return bucket === 'precision' || bucket === 'wild' ? dancerB : dancerA;
}

export { dancerA, dancerB };
