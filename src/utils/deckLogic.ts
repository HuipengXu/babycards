import type {
  CardBorderTheme,
  CardRarity,
  CardVolumeId,
  CardVolumeMeta,
  DeckStats,
  FilterState,
  GuardianCard,
} from '../types/card';

export const RARITY_ORDER: CardRarity[] = [
  'RARE',
  'SUPER RARE',
  'ULTRA RARE',
  'SECRET RARE',
];

export const RARITY_META: Record<
  CardRarity,
  {
    label: string;
    stars: string;
    cnLabel: string;
    dropWeight: number;
    accentColor: string;
    foilTone: string;
  }
> = {
  RARE: {
    label: 'RARE',
    stars: '★',
    cnLabel: '经典守护',
    dropWeight: 48,
    accentColor: '#2F6F4E',
    foilTone: '#B89448',
  },
  'SUPER RARE': {
    label: 'SUPER RARE',
    stars: '★★',
    cnLabel: '进阶精研',
    dropWeight: 32,
    accentColor: '#1E4E79',
    foilTone: '#9A8350',
  },
  'ULTRA RARE': {
    label: 'ULTRA RARE',
    stars: '★★★',
    cnLabel: '重磅必读',
    dropWeight: 15,
    accentColor: '#6B3F8A',
    foilTone: '#C89B3C',
  },
  'SECRET RARE': {
    label: 'SECRET RARE',
    stars: '✦',
    cnLabel: '黑金急救隐藏',
    dropWeight: 5,
    accentColor: '#1C1917',
    foilTone: '#D4A94E',
  },
};

const BORDER_THEME_PROMPT_DESC: Record<CardBorderTheme, string> = {
  emerald: 'deep emerald green Art Nouveau gold-filigree border with delicate emerald gemstone accents',
  sapphire: 'royal sapphire blue Art Nouveau gold-filigree border with starry botanical gold flourishes',
  amethyst: 'rich royal amethyst purple Art Nouveau gold-filigree border with luminous gold botanical scrollwork',
  obsidian: 'luxurious obsidian black and metallic gold-foil Art Nouveau border (SECRET RARE edition) with subtle starry sparkle',
  amber: 'warm gilded amber-ochre Art Nouveau gold-filigree border with soft sunlit botanical ornament',
  rosewood: 'warm muted rosewood-terracotta Art Nouveau gold-filigree border with gentle floral gold flourishes',
};

export function isCardIllustrated(
  card: GuardianCard,
  customImages?: Record<string, string>
): boolean {
  return Boolean(card.imageUrl || (customImages && customImages[card.id]));
}

export function resolveCardImageUrl(
  card: GuardianCard,
  customImages?: Record<string, string>
): string | undefined {
  if (customImages && customImages[card.id]) {
    return customImages[card.id];
  }
  return card.imageUrl;
}

export function filterCards(
  cards: GuardianCard[],
  filter: FilterState,
  customImages?: Record<string, string>
): GuardianCard[] {
  const q = filter.searchQuery.trim().toLowerCase();

  return cards.filter((card) => {
    if (filter.volumeId !== 'all' && card.volumeId !== filter.volumeId) {
      return false;
    }
    if (filter.rarity !== 'all' && card.rarity !== filter.rarity) {
      return false;
    }
    if (filter.ageStage !== 'all' && card.ageStage !== filter.ageStage) {
      return false;
    }
    if (filter.artStatus !== 'all') {
      const illustrated = isCardIllustrated(card, customImages);
      if (filter.artStatus === 'illustrated' && !illustrated) {
        return false;
      }
      if (filter.artStatus === 'draft' && illustrated) {
        return false;
      }
    }
    if (q.length > 0) {
      const searchable = [
        card.id,
        card.category,
        card.title,
        card.cardBody,
        card.aapChapter,
        card.whyItMatters,
        ...card.keywords,
      ]
        .join(' ')
        .toLowerCase();
      if (!searchable.includes(q)) {
        return false;
      }
    }
    return true;
  });
}

export function computeDeckStats(
  cards: GuardianCard[],
  customImages?: Record<string, string>
): DeckStats {
  const byRarity: Record<CardRarity, number> = {
    RARE: 0,
    'SUPER RARE': 0,
    'ULTRA RARE': 0,
    'SECRET RARE': 0,
  };
  const byVolume: Record<CardVolumeId, number> = {
    vol1_foundation: 0,
    vol2_hardcore: 0,
    vol3_diet_emergency: 0,
    vol4_newborn_sleep: 0,
    vol5_feeding_eating: 0,
    vol6_illness_care: 0,
    vol7_home_firstaid: 0,
    vol8_sensory_dev: 0,
    vol9_emotion_growth: 0,
  };

  let illustratedCount = 0;
  let draftCount = 0;

  for (const c of cards) {
    byRarity[c.rarity] += 1;
    byVolume[c.volumeId] += 1;
    if (isCardIllustrated(c, customImages)) {
      illustratedCount += 1;
    } else {
      draftCount += 1;
    }
  }

  return {
    total: cards.length,
    byRarity,
    byVolume,
    illustratedCount,
    draftCount,
  };
}

/**
 * Draws a 3-card booster pack from the deck without duplicates.
 * Guarantee: At least 1 card in every 3-card pack is SUPER RARE or higher.
 */
export function drawBoosterPack(
  cards: GuardianCard[],
  packSize = 3,
  rng: () => number = Math.random
): GuardianCard[] {
  if (cards.length <= packSize) {
    return [...cards];
  }

  const pickWeighted = (pool: GuardianCard[]): GuardianCard => {
    const totalWeight = pool.reduce(
      (sum, card) => sum + RARITY_META[card.rarity].dropWeight,
      0
    );
    let roll = rng() * totalWeight;
    for (const card of pool) {
      roll -= RARITY_META[card.rarity].dropWeight;
      if (roll <= 0) return card;
    }
    return pool[pool.length - 1];
  };

  const selected: GuardianCard[] = [];
  const usedIds = new Set<string>();

  for (let i = 0; i < packSize - 1; i++) {
    const remaining = cards.filter((c) => !usedIds.has(c.id));
    const chosen = pickWeighted(remaining);
    selected.push(chosen);
    usedIds.add(chosen.id);
  }

  const hasHighRarity = selected.some((c) => c.rarity !== 'RARE');
  const remaining = cards.filter((c) => !usedIds.has(c.id));
  const highPool = remaining.filter((c) => c.rarity !== 'RARE');
  const finalPool = !hasHighRarity && highPool.length > 0 ? highPool : remaining;
  selected.push(pickWeighted(finalPool));

  return selected;
}

/**
 * Builds a style-locked 3:4 Art Nouveau picture-book collectible card prompt
 * matching NO.01–NO.72 visual specifications.
 */
export function buildStyleLockedPrompt(card: GuardianCard): string {
  const rarityInfo = RARITY_META[card.rarity];
  const borderDesc = BORDER_THEME_PROMPT_DESC[card.borderTheme];

  return [
    `Create a full-bleed 3:4 vertical collectible parenting knowledge card strictly matching the vintage Art Nouveau storybook gouache style of the AAP Guardian Cards series (NO.01–NO.72).`,
    `Frame & Layout: ${borderDesc}, cream parchment inner background, warm golden scalloped upper illustration window, top-center ornamental emblem.`,
    `Header Text (crisp, accurate Simplified Chinese, zero typos):`,
    `- Top subtitle: "【${card.category}】${card.id}"`,
    `- Large bold serif main title: "${card.title}"`,
    `- Rarity badge line: "${rarityInfo.stars} ${card.rarity} ${rarityInfo.stars}"`,
    `Center Illustration (warm vintage children's picture-book ink & watercolor/gouache, tender human proportions, cozy lighting): ${card.illustrationBrief}`,
    `Bottom Parchment Text Box:`,
    `- Body copy: "${card.cardBody}"`,
    `- Bottom keywords with golden key icon: "关键词：${card.keywords.join(' · ')}"`,
    `Quality Requirements: Full-bleed edge-to-edge card artwork (no mockups, no surrounding tabletop, no fingers), razor-sharp legible Simplified Chinese typography, harmonious antique gold foil textures, 3:4 aspect ratio.`,
  ].join('\n');
}

export function serializePromptsToMarkdown(cards: GuardianCard[]): string {
  const lines: string[] = [
    '# 美国儿科学会(AAP)育儿守护卡 · 同款风格绘卡提示词全集',
    '',
    `> 共包含 ${cards.length} 张卡牌的风格锁定提示词（严格对齐 NO.01–NO.72 新艺术运动鎏金绘本画风，3:4 满版 896×1200）。`,
    '> 建议配合任意一张已完稿原画（如 NO.01 / NO.06 / NO.13）作为参考图一起生成，并在本工作室中直接点击「上传原画」替换对应卡片。',
    '',
  ];

  for (const card of cards) {
    lines.push(`## ${card.id} · 【${card.category}】${card.title}（${card.rarity}）`);
    lines.push('');
    lines.push('```text');
    lines.push(buildStyleLockedPrompt(card));
    lines.push('```');
    lines.push('');
  }

  return lines.join('\n');
}

export function serializeDeckToJson(
  cards: GuardianCard[],
  customImages?: Record<string, string>
): string {
  return JSON.stringify(
    {
      collection: '美国儿科学会(AAP)育儿守护卡 · 72张完整百科典藏图鉴',
      referenceBook:
        'Caring for Your Baby and Young Child: Birth to Age 5 (8th Ed., 2024, American Academy of Pediatrics)',
      totalCards: cards.length,
      totalVolumes: 9,
      cardDimensions: '896x1200 (3:4)',
      cards: cards.map((c) => ({
        id: c.id,
        number: c.number,
        volumeId: c.volumeId,
        category: c.category,
        title: c.title,
        rarity: c.rarity,
        ageStage: c.ageStage,
        artStatus: isCardIllustrated(c, customImages) ? 'illustrated' : 'editorial_draft',
        cardBody: c.cardBody,
        keywords: c.keywords,
        aapChapter: c.aapChapter,
        whyItMatters: c.whyItMatters,
        doList: c.doList,
        dontList: c.dontList,
        illustrationBrief: c.illustrationBrief,
      })),
    },
    null,
    2
  );
}

function escapeCsvCell(value: string): string {
  const escaped = value.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function serializeDeckToCsv(
  cards: GuardianCard[],
  customImages?: Record<string, string>
): string {
  const headers = [
    '编号',
    '分类篇名',
    '卡牌标题',
    '稀有度',
    '适用阶段',
    '所属卷册',
    '原画状态',
    '卡面文案',
    '关键词',
    'AAP百科出处',
    '核心原理',
    '画面构图脚本',
  ];

  const rows = cards.map((c) =>
    [
      c.id,
      c.category,
      c.title,
      c.rarity,
      c.ageStage,
      c.volumeId,
      isCardIllustrated(c, customImages) ? '已完稿原画' : '待绘文案卡稿',
      c.cardBody,
      c.keywords.join(' · '),
      c.aapChapter,
      c.whyItMatters,
      c.illustrationBrief,
    ]
      .map(escapeCsvCell)
      .join(',')
  );

  return '\uFEFF' + [headers.map(escapeCsvCell).join(','), ...rows].join('\n');
}

export interface ZipImageEntry {
  path: string;
  imageUrl: string;
  label: string;
}

export function sanitizeFilenameSegment(input: string): string {
  return input
    .trim()
    .replace(/[/\\:*?"<>|]+/g, '-')
    .replace(/\s+/g, '_');
}

export function inferImageExtension(imageUrl: string): string {
  if (imageUrl.startsWith('data:image/png')) return 'png';
  if (imageUrl.startsWith('data:image/webp')) return 'webp';
  if (imageUrl.startsWith('data:image/jpeg') || imageUrl.startsWith('data:image/jpg')) {
    return 'jpg';
  }
  const cleanUrl = imageUrl.split('?')[0].toLowerCase();
  if (cleanUrl.endsWith('.png')) return 'png';
  if (cleanUrl.endsWith('.webp')) return 'webp';
  return 'jpg';
}

export function buildZipManifestEntries(
  cards: GuardianCard[],
  volumes: CardVolumeMeta[],
  cardBackImageUrl: string,
  customImages?: Record<string, string>
): ZipImageEntry[] {
  const entries: ZipImageEntry[] = [];

  if (cardBackImageUrl) {
    const backExt = inferImageExtension(cardBackImageUrl);
    entries.push({
      path: `00_典藏星空卡背/AAP守护卡_00_典藏星空卡背_896x1200.${backExt}`,
      imageUrl: cardBackImageUrl,
      label: '典藏星空卡背',
    });
  }

  const volumeFolderMap = new Map<CardVolumeId, string>();
  volumes.forEach((vol, idx) => {
    const prefix = String(idx + 1).padStart(2, '0');
    const safeVolLabel = sanitizeFilenameSegment(`${vol.indexLabel}_${vol.name}`);
    volumeFolderMap.set(vol.id, `${prefix}_${safeVolLabel}`);
  });

  for (const card of cards) {
    const resolvedUrl = customImages?.[card.id] ?? card.imageUrl;
    if (!resolvedUrl) continue;
    const folder = volumeFolderMap.get(card.volumeId) ?? '99_其他';
    const ext = inferImageExtension(resolvedUrl);
    const safeCategory = sanitizeFilenameSegment(card.category);
    const safeTitle = sanitizeFilenameSegment(card.title);
    entries.push({
      path: `${folder}/${card.id}_${safeCategory}_${safeTitle}.${ext}`,
      imageUrl: resolvedUrl,
      label: `${card.id} ${card.title}`,
    });
  }

  return entries;
}

