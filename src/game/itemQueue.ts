// 负责安全洗牌与队列构造（含干扰项配比），均为无副作用纯函数
import Phaser from 'phaser';
import { LevelConfig, ItemDef } from '../types';

export function safeShuffle<T>(array: T[]): T[] {
  try {
    if (Phaser.Utils && Phaser.Utils.Array && typeof Phaser.Utils.Array.Shuffle === 'function') {
      const copy = [...array];
      Phaser.Utils.Array.Shuffle(copy);
      return copy;
    }
  } catch (e) {
    console.warn('Phaser shuffle failed, using fallback:', e);
  }
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function generateItemQueue(level: LevelConfig, targetCount: number): ItemDef[] {
  const items = [...level.items];
  const distractorCount = Math.floor(targetCount * level.distractorRatio);
  const normalCount = targetCount - distractorCount;

  const shuffled = safeShuffle(items);
  const queue: ItemDef[] = [];

  for (let i = 0; i < normalCount && i < shuffled.length; i++) {
    queue.push(shuffled[i]);
  }

  const distractorItems = safeShuffle([...level.items]);
  for (let i = 0; i < distractorCount; i++) {
    queue.push(distractorItems[i % distractorItems.length]);
  }

  return safeShuffle(queue);
}
