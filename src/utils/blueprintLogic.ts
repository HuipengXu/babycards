import type {
  BlueprintEntry,
  BlueprintFilterState,
  BlueprintStats,
  BookChapterId,
  BookChapterMeta,
  BookPartId,
} from '../types/blueprint';
import type { CardRarity } from '../types/card';

function csvEscape(value: string): string {
  const escaped = value.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function computeBlueprintStats(
  entries: BlueprintEntry[],
  chapters: BookChapterMeta[]
): BlueprintStats {
  const byPart: Record<BookPartId, { total: number; illustrated: number }> = {
    part1_growth: { total: 0, illustrated: 0 },
    part2_health_safety: { total: 0, illustrated: 0 },
  };

  const byChapter = {} as Record<BookChapterId, { total: number; illustrated: number }>;
  for (const ch of chapters) {
    byChapter[ch.id] = { total: 0, illustrated: 0 };
  }

  const byRarity: Record<CardRarity, number> = {
    RARE: 0,
    'SUPER RARE': 0,
    'ULTRA RARE': 0,
    'SECRET RARE': 0,
  };

  let illustrated = 0;

  for (const entry of entries) {
    const isLinked = Boolean(entry.linkedCardId);
    if (isLinked) illustrated += 1;

    byPart[entry.partId].total += 1;
    if (isLinked) byPart[entry.partId].illustrated += 1;

    if (byChapter[entry.chapterId]) {
      byChapter[entry.chapterId].total += 1;
      if (isLinked) byChapter[entry.chapterId].illustrated += 1;
    }

    byRarity[entry.rarity] += 1;
  }

  return {
    total: entries.length,
    illustrated,
    planned: entries.length - illustrated,
    byPart,
    byChapter,
    byRarity,
  };
}

export function filterBlueprintEntries(
  entries: BlueprintEntry[],
  filter: BlueprintFilterState
): BlueprintEntry[] {
  const q = filter.searchQuery.trim().toLowerCase();

  return entries.filter((entry) => {
    if (filter.partId !== 'all' && entry.partId !== filter.partId) {
      return false;
    }
    if (filter.chapterId !== 'all' && entry.chapterId !== filter.chapterId) {
      return false;
    }
    if (filter.status === 'illustrated' && !entry.linkedCardId) {
      return false;
    }
    if (filter.status === 'planned' && entry.linkedCardId) {
      return false;
    }
    if (filter.rarity !== 'all' && entry.rarity !== filter.rarity) {
      return false;
    }
    if (filter.ageStage !== 'all' && entry.ageStage !== filter.ageStage) {
      return false;
    }
    if (q.length > 0) {
      const haystack = [
        entry.code,
        entry.linkedCardId ?? '',
        entry.category,
        entry.title,
        entry.aapSection,
        entry.corePoint,
        entry.mythOrAction,
        entry.ageStage,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

export function formatBlueprintEntrySnippet(
  entry: BlueprintEntry,
  chapterTitle: string
): string {
  const statusText = entry.linkedCardId
    ? `已完稿原画（关联 ${entry.linkedCardId}）`
    : '扩展规划词条';
  return [
    `【${entry.code}｜${entry.category}｜${entry.title}】`,
    `所属篇章：${chapterTitle}（${entry.aapSection}）`,
    `建议稀有度：${entry.rarity} ｜ 适用阶段：${entry.ageStage} ｜ 状态：${statusText}`,
    `核心循证要点：${entry.corePoint}`,
    `误区破除/实操底线：${entry.mythOrAction}`,
  ].join('\n');
}

export function serializeBlueprintToCsv(
  entries: BlueprintEntry[],
  chapters: BookChapterMeta[]
): string {
  const chapterMap = new Map(chapters.map((c) => [c.id, c]));
  const headers = [
    '词条编号',
    '全书篇幅',
    '所属篇章',
    'AAP原书章节',
    '分类标签',
    '卡牌标题',
    '建议稀有度',
    '适用阶段',
    '原画状态',
    '关联已绘卡号',
    '核心循证要点',
    '误区破除与关键实操',
  ];

  const rows = entries.map((entry) => {
    const ch = chapterMap.get(entry.chapterId);
    return [
      entry.code,
      ch?.partLabel ?? entry.partId,
      ch ? `${ch.codeLabel} ${ch.title}` : entry.chapterId,
      entry.aapSection,
      entry.category,
      entry.title,
      entry.rarity,
      entry.ageStage,
      entry.linkedCardId ? '已完稿原画' : '扩展规划词条',
      entry.linkedCardId ?? '',
      entry.corePoint,
      entry.mythOrAction,
    ]
      .map(csvEscape)
      .join(',');
  });

  // UTF-8 BOM ensures Excel/Numbers display Chinese cleanly
  return '\uFEFF' + [headers.map(csvEscape).join(','), ...rows].join('\n');
}

export function serializeBlueprintToMarkdown(
  entries: BlueprintEntry[],
  chapters: BookChapterMeta[]
): string {
  const stats = computeBlueprintStats(entries, chapters);
  const lines: string[] = [
    '# 《美国儿科学会育儿百科（第8版 · 0–5岁）》全书 280 张守护卡完整词条框架',
    '',
    `- **全书词条总数**：${stats.total} 张（14 大核心篇章 × 20 张）`,
    `- **已完稿原画映射**：${stats.illustrated} 张（NO.01 – NO.72 100% 关联）`,
    `- **待扩展规划词条**：${stats.planned} 张`,
    `- **稀有度分布**：R ${stats.byRarity.RARE} / SR ${stats.byRarity['SUPER RARE']} / UR ${stats.byRarity['ULTRA RARE']} / SEC ${stats.byRarity['SECRET RARE']}`,
    '',
  ];

  const entriesByChapter = new Map<BookChapterId, BlueprintEntry[]>();
  for (const entry of entries) {
    const list = entriesByChapter.get(entry.chapterId) ?? [];
    list.push(entry);
    entriesByChapter.set(entry.chapterId, list);
  }

  let currentPart: BookPartId | null = null;
  for (const ch of chapters) {
    if (ch.partId !== currentPart) {
      currentPart = ch.partId;
      lines.push(
        '---',
        '',
        `## ${
          ch.partId === 'part1_growth'
            ? '上篇 · 分龄养育与日常照护（第 01–07 篇 · 140 张）'
            : '下篇 · 疾病症状、居家安全与急救百科（第 08–14 篇 · 140 张）'
        }`,
        ''
      );
    }

    const chEntries = entriesByChapter.get(ch.id) ?? [];
    const chIllustrated = chEntries.filter((e) => e.linkedCardId).length;
    lines.push(
      `### ${ch.codeLabel} · ${ch.title}（${ch.range}｜已绘 ${chIllustrated}/${chEntries.length}）`,
      `> ${ch.aapBookMapping} — ${ch.summary}`,
      '',
      '| 编号 | 分类 | 词条标题 | 稀有度 | 阶段 | 状态 | 核心循证要点 | 误区/实操底线 |',
      '| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |'
    );

    for (const e of chEntries) {
      const status = e.linkedCardId ? `已绘 ${e.linkedCardId}` : '规划中';
      const safe = (s: string) => s.replace(/\|/g, '｜');
      lines.push(
        `| ${e.code} | ${safe(e.category)} | **${safe(e.title)}** | ${e.rarity} | ${e.ageStage} | ${status} | ${safe(e.corePoint)} | ${safe(e.mythOrAction)} |`
      );
    }
    lines.push('');
  }

  return lines.join('\n');
}

export function serializeBlueprintToJson(
  entries: BlueprintEntry[],
  chapters: BookChapterMeta[]
): string {
  const stats = computeBlueprintStats(entries, chapters);
  return JSON.stringify(
    {
      schemaVersion: '2026.2-blueprint-280',
      bookReference:
        'American Academy of Pediatrics: Caring for Your Baby and Young Child: Birth to Age 5 (8th Edition, 2024)',
      generatedAt: new Date().toISOString(),
      stats,
      chapters,
      entries,
    },
    null,
    2
  );
}
