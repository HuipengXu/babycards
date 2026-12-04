import test from 'node:test';
import assert from 'node:assert/strict';
import { AAP_CARDS, CARD_VOLUMES, OFFICIAL_CARD_BACK } from '../data/aapCards';
import {
  buildStyleLockedPrompt,
  buildZipManifestEntries,
  computeDeckStats,
  drawBoosterPack,
  filterCards,
  isCardIllustrated,
  sanitizeFilenameSegment,
  serializeDeckToCsv,
  serializeDeckToJson,
  serializePromptsToMarkdown,
} from './deckLogic';

test('complete AAP deck has 72 unique sequential cards NO.01 through NO.72', () => {
  assert.equal(AAP_CARDS.length, 72);
  const ids = new Set(AAP_CARDS.map((c) => c.id));
  assert.equal(ids.size, 72);

  AAP_CARDS.forEach((card, idx) => {
    const expectedNum = idx + 1;
    assert.equal(card.number, expectedNum);
    assert.equal(card.id, `NO.${String(expectedNum).padStart(2, '0')}`);
    assert.ok(card.title.length >= 4, `${card.id} title should be non-empty`);
    assert.ok(card.cardBody.length >= 20, `${card.id} cardBody should be meaningful`);
    assert.equal(card.keywords.length, 3, `${card.id} should have 3 keywords`);
    assert.ok(card.doList.length >= 2, `${card.id} should have at least 2 do items`);
    assert.ok(card.dontList.length >= 2, `${card.id} should have at least 2 dont items`);
    assert.ok(
      card.illustrationBrief.length >= 30,
      `${card.id} should have a detailed illustrationBrief`
    );
  });

  assert.ok(OFFICIAL_CARD_BACK.imageUrl.includes('card_back_celestial'));
});

test('9 encyclopedia volumes sum to 72 cards and match deck stats (72/72 fully illustrated)', () => {
  assert.equal(CARD_VOLUMES.length, 9);
  const volumeSum = CARD_VOLUMES.reduce((acc, v) => acc + v.count, 0);
  assert.equal(volumeSum, 72);

  const stats = computeDeckStats(AAP_CARDS);
  assert.equal(stats.total, 72);
  assert.equal(stats.illustratedCount, 72); // NO.01..NO.72 100% illustrated
  assert.equal(stats.draftCount, 0);

  for (const vol of CARD_VOLUMES) {
    assert.equal(vol.count, 8);
    assert.equal(stats.byVolume[vol.id], 8);
  }

  // Verify custom uploaded image override preserves full 72/72 illustrated status
  const customMap = { 'NO.72': 'data:image/jpeg;base64,test' };
  const upgradedStats = computeDeckStats(AAP_CARDS, customMap);
  assert.equal(upgradedStats.illustratedCount, 72);
  assert.equal(upgradedStats.draftCount, 0);
  assert.equal(isCardIllustrated(AAP_CARDS[71], customMap), true);
});

test('filterCards accurately filters by volume, rarity, ageStage, artStatus, and search query', () => {
  const illustrated = filterCards(AAP_CARDS, {
    volumeId: 'all',
    rarity: 'all',
    ageStage: 'all',
    artStatus: 'illustrated',
    searchQuery: '',
  });
  assert.equal(illustrated.length, 72);
  assert.equal(illustrated[0].id, 'NO.01');
  assert.equal(illustrated[71].id, 'NO.72');

  const drafts = filterCards(AAP_CARDS, {
    volumeId: 'all',
    rarity: 'all',
    ageStage: 'all',
    artStatus: 'draft',
    searchQuery: '',
  });
  assert.equal(drafts.length, 0);

  const vol3 = filterCards(AAP_CARDS, {
    volumeId: 'vol3_diet_emergency',
    rarity: 'all',
    ageStage: 'all',
    artStatus: 'all',
    searchQuery: '',
  });
  assert.equal(vol3.length, 8);
  assert.deepEqual(
    vol3.map((c) => c.id),
    ['NO.17', 'NO.18', 'NO.19', 'NO.20', 'NO.21', 'NO.22', 'NO.23', 'NO.24']
  );

  const secrets = filterCards(AAP_CARDS, {
    volumeId: 'all',
    rarity: 'SECRET RARE',
    ageStage: 'all',
    artStatus: 'all',
    searchQuery: '',
  });
  assert.equal(secrets.length, 7); // NO.13, NO.21, NO.22, NO.25, NO.50, NO.52, NO.72

  const jaundiceSearch = filterCards(AAP_CARDS, {
    volumeId: 'all',
    rarity: 'all',
    ageStage: 'all',
    artStatus: 'all',
    searchQuery: '黄疸',
  });
  assert.equal(jaundiceSearch.length, 1);
  assert.equal(jaundiceSearch[0].id, 'NO.27');
});

test('drawBoosterPack returns 3 unique cards and guarantees at least one SUPER RARE+', () => {
  const illustratedPool = AAP_CARDS.filter((c) => isCardIllustrated(c));
  const zeroRng = () => 0.001;
  const pack = drawBoosterPack(illustratedPool, 3, zeroRng);
  assert.equal(pack.length, 3);
  assert.equal(new Set(pack.map((c) => c.id)).size, 3);
  assert.ok(
    pack.some((c) => c.rarity !== 'RARE'),
    'Pack must guarantee at least one SUPER RARE or higher card'
  );
});

test('style-locked prompt builder and serializers output complete 72-card structured data', () => {
  const finalCard = AAP_CARDS[71]; // NO.72 SECRET RARE
  const prompt = buildStyleLockedPrompt(finalCard);
  assert.ok(prompt.includes('NO.72'));
  assert.ok(prompt.includes(finalCard.title));
  assert.ok(prompt.includes(finalCard.cardBody));
  assert.ok(prompt.includes(finalCard.illustrationBrief));

  const md = serializePromptsToMarkdown(AAP_CARDS);
  assert.ok(md.includes('72 张卡牌'));
  assert.ok(md.includes('## NO.72'));

  const jsonText = serializeDeckToJson(AAP_CARDS);
  const parsed = JSON.parse(jsonText);
  assert.ok(parsed.referenceBook.includes('8th Ed.'));
  assert.equal(parsed.totalCards, 72);
  assert.equal(parsed.totalVolumes, 9);
  assert.equal(parsed.cards.length, 72);
  assert.equal(parsed.cards[71].id, 'NO.72');

  const csvText = serializeDeckToCsv(AAP_CARDS);
  const lines = csvText.trim().split('\n');
  assert.equal(lines.length, 73); // header + 72 rows
  assert.ok(lines[0].includes('画面构图脚本'));
  assert.ok(lines[27].includes('新生儿黄疸辨红线'));
});

test('buildZipManifestEntries generates 73 sanitized unique image paths across card back and 9 volumes', () => {
  const entries = buildZipManifestEntries(
    AAP_CARDS,
    CARD_VOLUMES,
    OFFICIAL_CARD_BACK.imageUrl
  );
  assert.equal(entries.length, 73); // 1 card back + 72 cards

  const uniquePaths = new Set(entries.map((e) => e.path));
  assert.equal(uniquePaths.size, 73);

  assert.equal(entries[0].path, '00_典藏星空卡背/AAP守护卡_00_典藏星空卡背_896x1200.jpg');
  assert.equal(entries[72].path, '09_第九卷_情绪管教与独立成长/NO.72_安全篇_隐私红绿灯防性侵.jpg');

  // Verify slash-containing title (NO.59 9/18/30月发育筛查) is sanitized without creating nested folders
  const card59Entry = entries.find((e) => e.path.includes('NO.59_'));
  assert.ok(card59Entry, 'NO.59 entry must exist');
  assert.equal(card59Entry.path.split('/').length, 2);
  assert.equal(sanitizeFilenameSegment('9/18/30月发育筛查'), '9-18-30月发育筛查');

  // Verify custom uploaded PNG data URL infers .png extension
  const customEntries = buildZipManifestEntries(
    AAP_CARDS,
    CARD_VOLUMES,
    OFFICIAL_CARD_BACK.imageUrl,
    { 'NO.01': 'data:image/png;base64,abc' }
  );
  const card01Custom = customEntries.find((e) => e.path.includes('NO.01_'));
  assert.ok(card01Custom?.path.endsWith('.png'));
});

