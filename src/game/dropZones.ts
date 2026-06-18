// 负责三栏落区的初始绘制、拖拽悬停高亮与落点命中检测
import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, ItemCategory } from '../types';

export const ZONE_COLORS: Record<ItemCategory, number> = {
  allowed: 0x27ae60,
  inspect: 0xf39c12,
  prohibited: 0xe74c3c,
};

export const ZONE_LABELS: Record<ItemCategory, string> = {
  allowed: '✅ 可入营',
  inspect: '🔍 需开箱',
  prohibited: '🚫 禁止携带',
};

export interface ZoneDef {
  category: ItemCategory;
  x: number;
  y: number;
  w: number;
  h: number;
  graphics: Phaser.GameObjects.Graphics;
}

export function isInZone(px: number, py: number, zone: { x: number; y: number; w: number; h: number }): boolean {
  return px >= zone.x && px <= zone.x + zone.w && py >= zone.y && py <= zone.y + zone.h;
}

export function buildZones(scene: Phaser.Scene): ZoneDef[] {
  const zoneW = 240;
  const zoneH = 160;
  const zoneY = GAME_HEIGHT - zoneH - 60;
  const gap = 40;
  const totalW = zoneW * 3 + gap * 2;
  const startX = (GAME_WIDTH - totalW) / 2;

  const categories: ItemCategory[] = ['allowed', 'inspect', 'prohibited'];
  const zones: ZoneDef[] = [];

  categories.forEach((cat, i) => {
    const x = startX + i * (zoneW + gap);
    const g = scene.add.graphics();

    g.fillStyle(ZONE_COLORS[cat], 0.15);
    g.fillRoundedRect(x, zoneY, zoneW, zoneH, 12);
    g.lineStyle(3, ZONE_COLORS[cat], 0.7);
    g.strokeRoundedRect(x, zoneY, zoneW, zoneH, 12);

    const label = scene.add.text(x + zoneW / 2, zoneY + 20, ZONE_LABELS[cat], {
      fontSize: '20px',
      fontFamily: 'Arial, sans-serif',
      color: Phaser.Display.Color.IntegerToColor(ZONE_COLORS[cat]).rgba,
      fontStyle: 'bold',
    });
    label.setOrigin(0.5);

    zones.push({ category: cat, x, y: zoneY, w: zoneW, h: zoneH, graphics: g });
  });

  return zones;
}

export function redrawZones(zones: ZoneDef[], highlightX: number, highlightY: number): void {
  zones.forEach(zone => {
    if (!zone.graphics || zone.graphics.active === false) return;
    const inZone = isInZone(highlightX, highlightY, zone);
    zone.graphics.clear();
    zone.graphics.fillStyle(ZONE_COLORS[zone.category], inZone ? 0.35 : 0.15);
    zone.graphics.fillRoundedRect(zone.x, zone.y, zone.w, zone.h, 12);
    zone.graphics.lineStyle(3, ZONE_COLORS[zone.category], inZone ? 1 : 0.7);
    zone.graphics.strokeRoundedRect(zone.x, zone.y, zone.w, zone.h, 12);
  });
}

export function resetZones(zones: ZoneDef[]): void {
  zones.forEach(zone => {
    if (!zone.graphics || zone.graphics.active === false) return;
    zone.graphics.clear();
    zone.graphics.fillStyle(ZONE_COLORS[zone.category], 0.15);
    zone.graphics.fillRoundedRect(zone.x, zone.y, zone.w, zone.h, 12);
    zone.graphics.lineStyle(3, ZONE_COLORS[zone.category], 0.7);
    zone.graphics.strokeRoundedRect(zone.x, zone.y, zone.w, zone.h, 12);
  });
}

export function findDroppedZone(zones: ZoneDef[], x: number, y: number): ItemCategory | null {
  for (const zone of zones) {
    if (isInZone(x, y, zone)) {
      return zone.category;
    }
  }
  return null;
}
