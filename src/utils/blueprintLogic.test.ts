import test from 'node:test';
import assert from 'node:assert/strict';
import { BLUEPRINT_CHAPTERS, BLUEPRINT_ENTRIES } from '../data/aapBlueprint';
import {
  computeBlueprintStats,
  filterBlueprintEntries,
  formatBlueprintEntrySnippet,
  serializeBlueprintToCsv,
  serializeBlueprintToJson,
  serializeBlueprintToMarkdown,
} from './blueprintLogic';

test('blueprint contains exactly 280 unique sequential entries across 14 chapters', () => {
  assert.equal(BLUEPRINT_CHAPTERS.length, 14);
  assert.equal(BLUEPRINT_ENTRIES.length, 280);

  const codes = new Set<string>();
  const titles = new Set<string>();
  const chapterCounts = new Map<string, number>();

  BLUEPRINT_ENTRIES.forEach((entry, index) => {
    const expectedNum = index + 1;
    const expectedCode = `E-${String(expectedNum).padStart(3, '0')}`;
    assert.equal(entry.number, expectedNum);
    assert.equal(entry.code, expectedCode);
    assert.ok(!codes.has(entry.code), `Duplicate code: ${entry.code}`);
    assert.ok(!titles.has(entry.title), `Duplicate title: ${entry.title}`);
    codes.add(entry.code);
    titles.add(entry.title);
    chapterCounts.set(
      entry.chapterId,
      (chapterCounts.get(entry.chapterId) ?? 0) + 1
    );
  });

  for (const ch of BLUEPRINT_CHAPTERS) {
    assert.equal(
      chapterCounts.get(ch.id),
      20,
      `Chapter ${ch.id} should contain 20 entries`
    );
  }
});

test('all 72 illustrated cards (NO.01 through NO.72) are mapped 1-to-1 with zero duplicates or gaps', () => {
  const linkedIds = BLUEPRINT_ENTRIES.map((e) => e.linkedCardId).filter(
    (id): id is string => Boolean(id)
  );
  assert.equal(linkedIds.length, 72);

  const uniqueLinked = new Set(linkedIds);
  assert.equal(uniqueLinked.size, 72, 'Duplicate linkedCardId detected');

  for (let i = 1; i <= 72; i += 1) {
    const id = `NO.${String(i).padStart(2, '0')}`;
    assert.ok(uniqueLinked.has(id), `Missing linkage for ${id}`);
  }
});

test('computeBlueprintStats and filterBlueprintEntries work accurately across all facets', () => {
  const stats = computeBlueprintStats(BLUEPRINT_ENTRIES, BLUEPRINT_CHAPTERS);
  assert.equal(stats.total, 280);
  assert.equal(stats.illustrated, 72);
  assert.equal(stats.planned, 208);
  assert.equal(stats.byPart.part1_growth.total, 140);
  assert.equal(stats.byPart.part2_health_safety.total, 140);
  assert.equal(
    stats.byPart.part1_growth.illustrated +
      stats.byPart.part2_health_safety.illustrated,
    72
  );

  const illustratedOnly = filterBlueprintEntries(BLUEPRINT_ENTRIES, {
    partId: 'all',
    chapterId: 'all',
    status: 'illustrated',
    rarity: 'all',
    ageStage: 'all',
    searchQuery: '',
  });
  assert.equal(illustratedOnly.length, 72);

  const plannedOnly = filterBlueprintEntries(BLUEPRINT_ENTRIES, {
    partId: 'all',
    chapterId: 'all',
    status: 'planned',
    rarity: 'all',
    ageStage: 'all',
    searchQuery: '',
  });
  assert.equal(plannedOnly.length, 208);

  const searchApgar = filterBlueprintEntries(BLUEPRINT_ENTRIES, {
    partId: 'all',
    chapterId: 'all',
    status: 'all',
    rarity: 'all',
    ageStage: 'all',
    searchQuery: '阿普加',
  });
  assert.equal(searchApgar.length, 1);
  assert.equal(searchApgar[0].code, 'E-008');

  const searchLinkedNo = filterBlueprintEntries(BLUEPRINT_ENTRIES, {
    partId: 'part2_health_safety',
    chapterId: 'ch09_firstaid_emergency',
    status: 'illustrated',
    rarity: 'all',
    ageStage: 'all',
    searchQuery: 'NO.54',
  });
  assert.equal(searchLinkedNo.length, 1);
  assert.equal(searchLinkedNo[0].title, '跌落撞头辨脑震荡');
});

test('CSV, Markdown, JSON serializers and snippet formatter produce valid full-book outputs', () => {
  const csv = serializeBlueprintToCsv(BLUEPRINT_ENTRIES, BLUEPRINT_CHAPTERS);
  assert.ok(csv.startsWith('\uFEFF'), 'CSV should include UTF-8 BOM');
  const csvLines = csv.split('\n');
  assert.equal(csvLines.length, 281); // 1 header + 280 rows

  const md = serializeBlueprintToMarkdown(BLUEPRINT_ENTRIES, BLUEPRINT_CHAPTERS);
  assert.ok(md.includes('全书 280 张守护卡完整词条框架'));
  assert.ok(md.includes('第 01 篇'));
  assert.ok(md.includes('第 14 篇'));
  assert.ok(md.includes('E-001'));
  assert.ok(md.includes('E-280'));

  const parsed = JSON.parse(
    serializeBlueprintToJson(BLUEPRINT_ENTRIES, BLUEPRINT_CHAPTERS)
  );
  assert.equal(parsed.stats.total, 280);
  assert.equal(parsed.chapters.length, 14);
  assert.equal(parsed.entries.length, 280);

  const snippet = formatBlueprintEntrySnippet(
    BLUEPRINT_ENTRIES[0],
    BLUEPRINT_CHAPTERS[0].title
  );
  assert.ok(snippet.includes('E-001'));
  assert.ok(snippet.includes('孕期选定儿科医生'));
});
