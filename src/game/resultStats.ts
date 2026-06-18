// 负责关末混淆榜聚合，从 processedItems 导出 ConfusionEntry 排行
import { ProcessedItem, ConfusionEntry } from '../types';
import { ZONE_LABELS } from './dropZones';

export function buildConfusionRanking(processedItems: ProcessedItem[]): ConfusionEntry[] {
  const mistakeMap = new Map<string, Map<string, number>>();
  processedItems.filter(i => !i.correct).forEach(i => {
    const label = i.def.label;
    const mistake = ZONE_LABELS[i.assignedCategory];
    if (!mistakeMap.has(label)) {
      mistakeMap.set(label, new Map());
    }
    const catMap = mistakeMap.get(label)!;
    catMap.set(mistake, (catMap.get(mistake) || 0) + 1);
  });

  return Array.from(mistakeMap.entries())
    .map(([label, mistakes]) => {
      let total = 0;
      let mostCommon = '';
      let mostCommonCount = 0;
      mistakes.forEach((count, mistake) => {
        total += count;
        if (count > mostCommonCount) {
          mostCommonCount = count;
          mostCommon = mistake;
        }
      });
      return { itemLabel: label, timesMisclassified: total, commonMistake: mostCommon };
    })
    .sort((a, b) => b.timesMisclassified - a.timesMisclassified)
    .slice(0, 5);
}
