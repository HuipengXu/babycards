import type { CardRarity } from './card';

export type BookPartId = 'part1_growth' | 'part2_health_safety';

export type BookChapterId =
  | 'ch01_prenatal_birth'
  | 'ch02_newborn_care'
  | 'ch03_milk_feeding'
  | 'ch04_solids_nutrition'
  | 'ch05_sleep_science'
  | 'ch06_motor_sensory_dev'
  | 'ch07_emotion_family'
  | 'ch08_home_travel_safety'
  | 'ch09_firstaid_emergency'
  | 'ch10_fever_vaccine_meds'
  | 'ch11_respiratory_ent'
  | 'ch12_gi_skin_allergy'
  | 'ch13_dental_eye_ortho'
  | 'ch14_special_chronic';

export type BlueprintAgeStage =
  | '孕晚期'
  | '0-1月'
  | '0-6月'
  | '6-12月'
  | '0-12月'
  | '1-3岁'
  | '3-5岁'
  | '0-5岁全阶段';

export type BlueprintStatusFilter = 'all' | 'illustrated' | 'planned';

export interface BookChapterMeta {
  id: BookChapterId;
  order: number; // 1..14
  partId: BookPartId;
  partLabel: string;
  codeLabel: string; // e.g. '第 01 篇'
  title: string;
  aapBookMapping: string; // Corresponding AAP 8th Ed. chapters
  range: string; // e.g. 'E-001 – E-020'
  summary: string;
}

export interface BlueprintEntry {
  code: string; // 'E-001' .. 'E-280'
  number: number; // 1..280
  partId: BookPartId;
  chapterId: BookChapterId;
  category: string; // e.g. '备产篇', '睡眠篇', '急救篇'
  title: string; // Concise 6-12 Chinese char card title
  rarity: CardRarity;
  ageStage: BlueprintAgeStage;
  aapSection: string; // AAP 8th Ed. chapter/topic anchor
  corePoint: string; // One-sentence evidence-based core rule
  mythOrAction: string; // Common myth busted or key action threshold
  linkedCardId?: string; // 'NO.01' .. 'NO.72' when already illustrated
}

export interface BlueprintFilterState {
  partId: BookPartId | 'all';
  chapterId: BookChapterId | 'all';
  status: BlueprintStatusFilter;
  rarity: CardRarity | 'all';
  ageStage: BlueprintAgeStage | 'all';
  searchQuery: string;
}

export interface BlueprintStats {
  total: number;
  illustrated: number;
  planned: number;
  byPart: Record<BookPartId, { total: number; illustrated: number }>;
  byChapter: Record<BookChapterId, { total: number; illustrated: number }>;
  byRarity: Record<CardRarity, number>;
}
