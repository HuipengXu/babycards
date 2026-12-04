export type CardRarity = 'RARE' | 'SUPER RARE' | 'ULTRA RARE' | 'SECRET RARE';

export type CardVolumeId =
  | 'vol1_foundation'
  | 'vol2_hardcore'
  | 'vol3_diet_emergency'
  | 'vol4_newborn_sleep'
  | 'vol5_feeding_eating'
  | 'vol6_illness_care'
  | 'vol7_home_firstaid'
  | 'vol8_sensory_dev'
  | 'vol9_emotion_growth';

export type AgeStage =
  | '0-6月'
  | '6-12月'
  | '0-12月'
  | '1-3岁'
  | '3-5岁'
  | '0-5岁全阶段';

export type CardArtMode = 'raster_original' | 'raster_generated' | 'editorial_draft';

export type ArtStatusFilter = 'all' | 'illustrated' | 'draft';

export type CardBorderTheme =
  | 'emerald'
  | 'sapphire'
  | 'amethyst'
  | 'obsidian'
  | 'amber'
  | 'rosewood';

export interface CardVolumeMeta {
  id: CardVolumeId;
  indexLabel: string;
  name: string;
  range: string;
  summary: string;
  count: number;
}

export interface GuardianCard {
  id: string; // e.g. 'NO.01' .. 'NO.72'
  number: number; // 1..72
  category: string; // e.g. '睡眠篇'
  title: string; // e.g. '仰睡大过天'
  rarity: CardRarity;
  volumeId: CardVolumeId;
  ageStage: AgeStage;
  artMode: CardArtMode;
  imageUrl?: string;
  borderTheme: CardBorderTheme;
  cardBody: string; // Concise text displayed on the card face
  keywords: string[];
  aapChapter: string;
  whyItMatters: string;
  doList: string[];
  dontList: string[];
  illustrationBrief: string; // Art direction scene brief for style-locked AI painting
}

export interface FilterState {
  volumeId: CardVolumeId | 'all';
  rarity: CardRarity | 'all';
  ageStage: AgeStage | 'all';
  artStatus: ArtStatusFilter;
  searchQuery: string;
}

export interface DeckStats {
  total: number;
  byRarity: Record<CardRarity, number>;
  byVolume: Record<CardVolumeId, number>;
  illustratedCount: number;
  draftCount: number;
}
