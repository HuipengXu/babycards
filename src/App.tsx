import React, { useEffect, useMemo, useState } from 'react';
import {
  Download,
  Printer,
  RotateCw,
  Search,
  Shuffle,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { AAP_CARDS, CARD_VOLUMES, OFFICIAL_CARD_BACK } from './data/aapCards';
import type {
  AgeStage,
  ArtStatusFilter,
  CardVolumeId,
  FilterState,
  GuardianCard,
} from './types/card';
import {
  computeDeckStats,
  filterCards,
  isCardIllustrated,
  RARITY_META,
  RARITY_ORDER,
} from './utils/deckLogic';
import { downloadRasterImage } from './utils/cardExporter';
import {
  loadAllCustomCardImages,
  removeCustomCardImage,
  saveCustomCardImage,
} from './utils/customCardStore';
import { CardGridItem } from './components/CardGridItem';
import { CardLightbox } from './components/CardLightbox';
import { PackDrawModal } from './components/PackDrawModal';
import { ExportStudioModal } from './components/ExportStudioModal';
import { PrintSheetView } from './components/PrintSheetView';
import { BlueprintFrameworkSection } from './components/BlueprintFrameworkSection';

const AGE_STAGES: AgeStage[] = [
  '0-6月',
  '6-12月',
  '0-12月',
  '1-3岁',
  '3-5岁',
  '0-5岁全阶段',
];

export default function App() {
  const [filter, setFilter] = useState<FilterState>({
    volumeId: 'all',
    rarity: 'all',
    ageStage: 'all',
    artStatus: 'all',
    searchQuery: '',
  });
  const [customImages, setCustomImages] = useState<Record<string, string>>({});
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [showPackModal, setShowPackModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [printMode, setPrintMode] = useState(false);
  const [heroBackFlipped, setHeroBackFlipped] = useState(false);

  useEffect(() => {
    let active = true;
    loadAllCustomCardImages().then((stored) => {
      if (active && Object.keys(stored).length > 0) {
        setCustomImages(stored);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(
    () => computeDeckStats(AAP_CARDS, customImages),
    [customImages]
  );

  const filteredCards = useMemo(
    () => filterCards(AAP_CARDS, filter, customImages),
    [filter, customImages]
  );

  const volumeIllustratedMap = useMemo(() => {
    const counts: Record<CardVolumeId, number> = {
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
    for (const card of AAP_CARDS) {
      if (isCardIllustrated(card, customImages)) {
        counts[card.volumeId] += 1;
      }
    }
    return counts;
  }, [customImages]);

  const selectedIndex = useMemo(() => {
    if (!selectedCardId) return -1;
    return filteredCards.findIndex((c) => c.id === selectedCardId);
  }, [filteredCards, selectedCardId]);

  const selectedCard: GuardianCard | null = useMemo(() => {
    if (!selectedCardId) return null;
    return AAP_CARDS.find((c) => c.id === selectedCardId) ?? null;
  }, [selectedCardId]);

  const hasActiveFilters =
    filter.volumeId !== 'all' ||
    filter.rarity !== 'all' ||
    filter.ageStage !== 'all' ||
    filter.artStatus !== 'all' ||
    filter.searchQuery.trim().length > 0;

  const resetFilters = () => {
    setFilter({
      volumeId: 'all',
      rarity: 'all',
      ageStage: 'all',
      artStatus: 'all',
      searchQuery: '',
    });
  };

  const handleUploadCustomImage = async (cardId: string, dataUrl: string) => {
    await saveCustomCardImage(cardId, dataUrl);
    setCustomImages((prev) => ({ ...prev, [cardId]: dataUrl }));
  };

  const handleRemoveCustomImage = async (cardId: string) => {
    await removeCustomCardImage(cardId);
    setCustomImages((prev) => {
      const next = { ...prev };
      delete next[cardId];
      return next;
    });
  };

  const handleSelectVolumeFromMap = (volumeId: CardVolumeId) => {
    setFilter((prev) => ({ ...prev, volumeId, artStatus: 'all' }));
    const atlasEl = document.getElementById('atlas');
    if (atlasEl) {
      atlasEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handlePrevCard = () => {
    if (!selectedCard) return;
    const pool = filteredCards.length > 0 ? filteredCards : AAP_CARDS;
    const idx = pool.findIndex((c) => c.id === selectedCard.id);
    const prevIdx = idx <= 0 ? pool.length - 1 : idx - 1;
    setSelectedCardId(pool[prevIdx].id);
  };

  const handleNextCard = () => {
    if (!selectedCard) return;
    const pool = filteredCards.length > 0 ? filteredCards : AAP_CARDS;
    const idx = pool.findIndex((c) => c.id === selectedCard.id);
    const nextIdx = idx < 0 || idx >= pool.length - 1 ? 0 : idx + 1;
    setSelectedCardId(pool[nextIdx].id);
  };

  if (printMode) {
    return (
      <PrintSheetView
        cards={AAP_CARDS}
        customImages={customImages}
        onExit={() => setPrintMode(false)}
      />
    );
  }

  const artStatusOptions: { value: ArtStatusFilter; label: string }[] = [
    { value: 'all', label: `全部百科 (${stats.total})` },
    { value: 'illustrated', label: `已完稿原画 (${stats.illustratedCount})` },
    { value: 'draft', label: `待绘文案卡稿 (${stats.draftCount})` },
  ];

  return (
    <div className="min-h-screen bg-[#F8F5EE] text-[#1C1917] flex flex-col">
      {/* Top Bar Contract: strict 1-row, 3-zone */}
      <header className="sticky top-0 z-30 bg-[#F8F5EE]/95 backdrop-blur-xs border-b border-[#E5DEC9]">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#top"
            className="text-lg font-editorial font-bold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0"
          >
            AAP 育儿守护卡
          </a>

          {/* Zone 2: 4 concise single-line text nav links */}
          <nav
            aria-label="主导航"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#574F46]"
          >
            <a
              href="#atlas"
              className="hover:text-[#1C1917] transition-colors whitespace-nowrap shrink-0"
            >
              全套图鉴
            </a>
            <a
              href="#volumes"
              className="hover:text-[#1C1917] transition-colors whitespace-nowrap shrink-0"
            >
              九卷百科
            </a>
            <a
              href="#blueprint"
              className="hover:text-[#1C1917] transition-colors whitespace-nowrap shrink-0"
            >
              全书280词条
            </a>
            <a
              href="#card-back"
              className="hover:text-[#1C1917] transition-colors whitespace-nowrap shrink-0"
            >
              卡背与规格
            </a>
            <button
              type="button"
              onClick={() => setShowPackModal(true)}
              className="hover:text-[#1C1917] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              试抽体验
            </button>
          </nav>

          {/* Zone 3: 1 primary CTA */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setShowExportModal(true)}
              className="px-4 py-2 text-xs font-medium rounded-lg bg-[#1E3A5F] text-white hover:bg-[#162C49] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              导出套卡
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Editorial Masthead Hero */}
        <section className="max-w-7xl mx-auto px-6 pt-10 pb-12 lg:pt-14 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left: Editorial Headline & Summary */}
            <div className="lg:col-span-6">
              <p className="text-xs tracking-wider text-[#8B5E2A] font-medium">
                美国儿科学会育儿百科 (第8版 · 2024 · 0–5岁) · 九卷 72 张全书编目
              </p>

              <h1
                className="mt-3 text-3xl sm:text-4xl lg:text-[44px] font-editorial font-bold text-[#1C1917] leading-[1.18] tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                全套 72 张育儿守护卡
                <br />
                百科全卷典藏工作室
              </h1>

              <p className="mt-5 text-[15px] sm:text-base text-[#4A423B] leading-relaxed max-w-xl">
                完整覆盖近千页《美国儿科学会育儿百科（第8版）》9 大核心卷册。全套{' '}
                <strong className="font-semibold text-[#1C1917] tabular-nums">
                  {stats.illustratedCount} / {stats.total}
                </strong>{' '}
                张同款复古鎏金绘本原画（NO.01–NO.72，第一至第九卷全部 8/8 满卷完稿，压轴收官含迎接二胎、入园适应与第 7 张黑金隐藏卡《隐私红绿灯防性侵》）及典藏星空卡背已全部完稿，支持 3D 翻卡、A4 九宫格排版打印、原画抽卡与全量导出。
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowPackModal(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-[#1E3A5F] text-white hover:bg-[#162C49] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Shuffle className="w-4 h-4" />
                  试抽全套原画卡包
                </button>
                <button
                  type="button"
                  onClick={() => setPrintMode(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg border border-[#CFC5B2] bg-[#FBF9F5] text-[#292524] hover:bg-white transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  A4 九宫格排版预览
                </button>
              </div>
            </div>

            {/* Right: Curated 3-Card Fan Showcase (NO.72 SECRET RARE + Card Back + NO.71 RARE) */}
            <div className="lg:col-span-6">
              <div className="relative bg-[#EFEAE0] border border-[#E2DACB] rounded-2xl p-6 sm:p-8">
                <div className="grid grid-cols-3 gap-3 sm:gap-5 items-center">
                  {/* Left showcase card: NO.72 SECRET RARE */}
                  <button
                    type="button"
                    onClick={() => setSelectedCardId('NO.72')}
                    aria-label="预览压轴黑金隐藏卡 NO.72 隐私红绿灯防性侵"
                    className="aspect-[3/4] rounded-[12px] overflow-hidden shadow-md ring-1 ring-black/10 -rotate-2 hover:rotate-0 hover:-translate-y-1 transition-transform duration-200 cursor-pointer"
                  >
                    <img
                      src={AAP_CARDS[71].imageUrl}
                      alt="NO.72 隐私红绿灯防性侵"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>

                  {/* Center hero card: Official Celestial Card Back */}
                  <button
                    type="button"
                    onClick={() => {
                      const el = document.getElementById('card-back');
                      if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }}
                    aria-label="查看官方星空鎏金卡背详情"
                    className="aspect-[3/4] rounded-[14px] overflow-hidden shadow-xl ring-1 ring-black/15 scale-105 hover:scale-[1.08] transition-transform duration-200 z-10 cursor-pointer"
                  >
                    <img
                      src={OFFICIAL_CARD_BACK.imageUrl}
                      alt={OFFICIAL_CARD_BACK.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>

                  {/* Right showcase card: NO.71 RARE */}
                  <button
                    type="button"
                    onClick={() => setSelectedCardId('NO.71')}
                    aria-label="预览收官原画 NO.71 入园适应与睡眠过渡"
                    className="aspect-[3/4] rounded-[12px] overflow-hidden shadow-md ring-1 ring-black/10 rotate-2 hover:rotate-0 hover:-translate-y-1 transition-transform duration-200 cursor-pointer"
                  >
                    <img
                      src={AAP_CARDS[70].imageUrl}
                      alt="NO.71 入园适应与睡眠过渡"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>
                </div>

                <div className="mt-6 pt-4 border-t border-[#DFD7C8] flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B6258]">
                  <span>全套满卷收官 · NO.72 隐私防性侵黑金隐藏 / 星空卡背 / NO.71 入园适应</span>
                  <span className="font-mono tabular-nums">3:4 · 896×1200</span>
                </div>
              </div>
            </div>
          </div>

          {/* Operational Utility Ribbon: Full-width clean tabular KPI bar */}
          <div className="mt-12 border-y border-[#DFD7C8] py-5 grid grid-cols-2 sm:grid-cols-4 gap-6">
            <div>
              <p className="text-xs text-[#6B6258]">完整百科卡组规模</p>
              <p className="mt-1 text-2xl font-editorial font-bold text-[#1C1917] tabular-nums">
                {stats.total} 张正卡 + 1 卡背
              </p>
            </div>
            <div>
              <p className="text-xs text-[#6B6258]">同款原画完稿进度</p>
              <p className="mt-1 text-2xl font-editorial font-bold text-[#1C1917] tabular-nums">
                {stats.draftCount === 0
                  ? `${stats.illustratedCount} / ${stats.total} 全满完稿`
                  : `${stats.illustratedCount} 已绘 · ${stats.draftCount} 文案定稿`}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#6B6258]">稀有度梯度分布</p>
              <p className="mt-1 text-sm sm:text-base font-semibold text-[#1C1917] font-mono tabular-nums pt-1">
                R {stats.byRarity.RARE} / SR {stats.byRarity['SUPER RARE']} / UR {stats.byRarity['ULTRA RARE']} / SEC {stats.byRarity['SECRET RARE']}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#6B6258]">百科卷册与年龄跨度</p>
              <p className="mt-1 text-2xl font-editorial font-bold text-[#1C1917]">
                9 大卷 · 出生至 5 岁
              </p>
            </div>
          </div>
        </section>

        {/* Complete 72-Card Atlas Section */}
        <section id="atlas" className="max-w-7xl mx-auto px-6 pb-20 scroll-mt-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E5DEC9]">
            <div>
              <p className="text-xs text-[#6B6258] tracking-wide">
                图鉴总览 · 点击卡片可 3D 翻转看卡背、阅读 AAP 循证解析、复制绘卡提示词或导入原画
              </p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-editorial font-bold text-[#1C1917]">
                全套百科守护卡图鉴（NO.01 – NO.72）
              </h2>
            </div>

            {/* Artwork Status Segmented Control */}
            <div className="flex items-center gap-3">
              <div
                className="inline-flex rounded-lg border border-[#DCD3C2] bg-[#EFEAE0] p-0.5 text-xs"
                role="group"
                aria-label="按原画完稿状态筛选"
              >
                {artStatusOptions.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() =>
                      setFilter((f) => ({ ...f, artStatus: opt.value }))
                    }
                    className={`px-3 py-1.5 rounded-md font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      filter.artStatus === opt.value
                        ? 'bg-[#1E3A5F] text-white'
                        : 'text-[#4A423B] hover:text-[#1C1917]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <span className="hidden sm:inline text-xs text-[#6B6258] font-mono tabular-nums whitespace-nowrap">
                显示 {filteredCards.length} / {AAP_CARDS.length}
              </span>
            </div>
          </div>

          {/* Nine-Volume Segmented Control */}
          <div className="mt-5 flex items-center gap-1.5 overflow-x-auto pb-2">
            <button
              type="button"
              onClick={() => setFilter((f) => ({ ...f, volumeId: 'all' }))}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter.volumeId === 'all'
                  ? 'bg-[#1E3A5F] text-white'
                  : 'bg-[#EFEAE0] text-[#4A423B] hover:bg-[#E5DEC9]'
              }`}
            >
              全部九卷 ({AAP_CARDS.length})
            </button>
            {CARD_VOLUMES.map((vol) => (
              <button
                key={vol.id}
                type="button"
                onClick={() => setFilter((f) => ({ ...f, volumeId: vol.id }))}
                className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter.volumeId === vol.id
                    ? 'bg-[#1E3A5F] text-white'
                    : 'bg-[#EFEAE0] text-[#4A423B] hover:bg-[#E5DEC9]'
                }`}
              >
                {vol.indexLabel} · {vol.name} ({vol.count})
              </button>
            ))}
          </div>

          {/* Filter & Search Utility Row */}
          <div className="mt-3.5 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
            {/* Rarity Filter */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#787066] mr-1 shrink-0" />
              <button
                type="button"
                onClick={() => setFilter((f) => ({ ...f, rarity: 'all' }))}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter.rarity === 'all'
                    ? 'border-[#1C1917] bg-[#1C1917] text-white'
                    : 'border-[#DCD3C2] bg-[#FBF9F5] text-[#4A423B] hover:border-[#B8AD99]'
                }`}
              >
                全部稀有度
              </button>
              {RARITY_ORDER.map((rarity) => (
                <button
                  key={rarity}
                  type="button"
                  onClick={() => setFilter((f) => ({ ...f, rarity }))}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filter.rarity === rarity
                      ? 'border-[#8B5E2A] bg-[#8B5E2A] text-white'
                      : 'border-[#DCD3C2] bg-[#FBF9F5] text-[#4A423B] hover:border-[#B8AD99]'
                  }`}
                >
                  {RARITY_META[rarity].stars} {rarity}
                </button>
              ))}
            </div>

            {/* Age Stage + Search Input */}
            <div className="flex items-center gap-2.5">
              <label htmlFor="age-stage-filter" className="sr-only">
                按适用月龄筛选
              </label>
              <select
                id="age-stage-filter"
                value={filter.ageStage}
                onChange={(e) =>
                  setFilter((f) => ({
                    ...f,
                    ageStage: e.target.value as AgeStage | 'all',
                  }))
                }
                className="px-3 py-2 text-xs bg-[#FBF9F5] border border-[#DCD3C2] rounded-lg text-[#292524] focus:outline-none focus:border-[#1E3A5F]"
              >
                <option value="all">全部月龄阶段</option>
                {AGE_STAGES.map((stage) => (
                  <option key={stage} value={stage}>
                    {stage}
                  </option>
                ))}
              </select>

              <div className="relative flex-1 sm:w-64">
                <Search className="w-3.5 h-3.5 text-[#787066] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <label htmlFor="card-search-input" className="sr-only">
                  搜索卡牌标题或知识点
                </label>
                <input
                  id="card-search-input"
                  type="text"
                  value={filter.searchQuery}
                  onChange={(e) =>
                    setFilter((f) => ({ ...f, searchQuery: e.target.value }))
                  }
                  placeholder="搜索编号、标题或知识点（如黄疸、湿疹）"
                  className="w-full pl-8 pr-8 py-2 text-xs bg-[#FBF9F5] border border-[#DCD3C2] rounded-lg text-[#1C1917] placeholder:text-[#968C80] focus:outline-none focus:border-[#1E3A5F]"
                />
                {filter.searchQuery && (
                  <button
                    type="button"
                    onClick={() => setFilter((f) => ({ ...f, searchQuery: '' }))}
                    aria-label="清空搜索词"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#787066] hover:text-[#1C1917] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-3 py-2 text-xs font-medium text-[#8B5E2A] hover:text-[#613E17] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  重置筛选
                </button>
              )}
            </div>
          </div>

          {/* Card Atlas Grid */}
          {filteredCards.length > 0 ? (
            <div
              data-testid="card-atlas-grid"
              className="mt-8 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-8"
            >
              {filteredCards.map((card) => (
                <CardGridItem
                  key={card.id}
                  card={card}
                  customImageUrl={customImages[card.id]}
                  onSelect={(c) => setSelectedCardId(c.id)}
                />
              ))}
            </div>
          ) : (
            <div className="mt-10 py-16 text-center border border-[#E5DEC9] rounded-xl bg-[#FBF9F5]">
              <p className="text-base font-editorial font-semibold text-[#1C1917]">
                当前筛选条件下暂无匹配的守护卡
              </p>
              <p className="mt-1.5 text-xs text-[#6B6258]">
                请尝试更换关键词，或重置筛选查看全部 72 张百科卡牌。
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 px-4 py-2 text-xs font-medium rounded-lg bg-[#1E3A5F] text-white hover:bg-[#162C49] transition-colors cursor-pointer"
              >
                查看全部 72 张卡牌
              </button>
            </div>
          )}
        </section>

        {/* Nine-Volume Encyclopedia Syllabus Index */}
        <section
          id="volumes"
          className="border-t border-[#E5DEC9] bg-[#F2ECE1] py-16 scroll-mt-16"
        >
          <div className="max-w-7xl mx-auto px-6">
            <div className="max-w-2xl">
              <p className="text-xs text-[#8B5E2A] font-medium">
                全书知识体系映射 · Caring for Your Baby and Young Child (8th Ed. · 2024)
              </p>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-editorial font-bold text-[#1C1917]">
                九大百科卷册完整编目（9 × 8 = 72 张）
              </h2>
              <p className="mt-2.5 text-sm text-[#574F46] leading-relaxed">
                每卷严格对应《美国儿科学会育儿百科》核心章节，点击任意卷册即可定位筛选。所有待绘文案卡稿均已备齐同款画风提示词，可按批次持续补齐手绘原画。
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {CARD_VOLUMES.map((vol, index) => {
                const doneCount = volumeIllustratedMap[vol.id];
                const allDone = doneCount === vol.count;
                return (
                  <button
                    key={vol.id}
                    type="button"
                    onClick={() => handleSelectVolumeFromMap(vol.id)}
                    className="text-left p-6 rounded-xl bg-[#FBF9F5] border border-[#E2DACB] hover:border-[#1E3A5F] transition-colors flex flex-col justify-between cursor-pointer"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs text-[#6B6258]">
                        <span className="font-mono font-semibold text-[#8B5E2A] tabular-nums">
                          {String(index + 1).padStart(2, '0')}. {vol.indexLabel}
                        </span>
                        <span className="font-mono tabular-nums">{vol.range}</span>
                      </div>
                      <h3 className="mt-2 text-lg font-editorial font-bold text-[#1C1917]">
                        {vol.name}
                      </h3>
                      <p className="mt-2 text-sm text-[#574F46] leading-relaxed">
                        {vol.summary}
                      </p>
                    </div>
                    <div className="mt-5 pt-3 border-t border-[#EAE3D5] flex items-center justify-between text-xs">
                      <span
                        className={`tabular-nums font-medium ${
                          allDone ? 'text-[#265C3E]' : 'text-[#6B6258]'
                        }`}
                      >
                        {allDone
                          ? `原画完稿 ${doneCount}/${vol.count}`
                          : doneCount > 0
                          ? `原画 ${doneCount}/${vol.count} · 文案定稿`
                          : `0/${vol.count} 原画 · 8 张文案定稿`}
                      </span>
                      <span className="font-medium text-[#1E3A5F]">
                        浏览本卷 →
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Complete 280-Card Full-Book Encyclopedia Blueprint */}
        <BlueprintFrameworkSection
          onOpenCard={(cardId) => setSelectedCardId(cardId)}
        />

        {/* Official Card Back & Production Specification Section */}
        <section
          id="card-back"
          className="border-t border-[#E5DEC9] max-w-7xl mx-auto px-6 py-16 scroll-mt-16"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Interactive Front/Back Specimen Viewer */}
            <div className="lg:col-span-5 flex flex-col items-center">
              <div className="w-full max-w-[320px] aspect-[3/4] card-perspective">
                <div
                  className="relative w-full h-full card-transform-3d"
                  style={{
                    transform: heroBackFlipped
                      ? 'rotateY(180deg)'
                      : 'rotateY(0deg)',
                  }}
                >
                  {/* Default: Official Celestial Card Back */}
                  <div className="absolute inset-0 card-face rounded-[18px] overflow-hidden shadow-xl ring-1 ring-black/15 bg-[#0F1E3A]">
                    <img
                      src={OFFICIAL_CARD_BACK.imageUrl}
                      alt={OFFICIAL_CARD_BACK.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Flipped: Card Front Example (NO.25 SECRET RARE) */}
                  <div className="absolute inset-0 card-face card-face-back rounded-[18px] overflow-hidden shadow-xl ring-1 ring-black/15 bg-[#1C1917]">
                    <img
                      src={AAP_CARDS[24].imageUrl}
                      alt="NO.25 3月内发烧速急诊"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setHeroBackFlipped((v) => !v)}
                className="mt-5 inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg border border-[#CFC5B2] bg-[#FBF9F5] text-[#292524] hover:bg-white transition-colors whitespace-nowrap cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5" />
                {heroBackFlipped ? '翻回星空卡背' : '翻转对比正面原画'}
              </button>
            </div>

            {/* Accession Metadata & Next-Step Delivery Readiness */}
            <div className="lg:col-span-7">
              <p className="text-xs text-[#8B5E2A] font-medium">
                通用典藏背面 · 适配双面实体印刷与 App/网页翻卡动效
              </p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-editorial font-bold text-[#1C1917]">
                {OFFICIAL_CARD_BACK.title}
              </h2>
              <p className="mt-3 text-sm sm:text-[15px] text-[#4A423B] leading-relaxed">
                {OFFICIAL_CARD_BACK.description}
              </p>

              {/* Museum Accession Definition List */}
              <dl className="mt-6 border-t border-[#E5DEC9] divide-y divide-[#E5DEC9] text-sm">
                <div className="py-3.5 grid grid-cols-3 gap-4">
                  <dt className="text-[#6B6258]">标准规格</dt>
                  <dd className="col-span-2 font-mono text-[#1C1917] tabular-nums">
                    {OFFICIAL_CARD_BACK.dimensions}
                  </dd>
                </div>
                <div className="py-3.5 grid grid-cols-3 gap-4">
                  <dt className="text-[#6B6258]">百科套卡规模</dt>
                  <dd className="col-span-2 text-[#1C1917]">
                    72 张独立单卡（9 卷 × 8 张）+ 1 张星空鎏金通用卡背；全套 {stats.illustratedCount} 张高清原画已 100% 满卷完稿
                  </dd>
                </div>
                <div className="py-3.5 grid grid-cols-3 gap-4">
                  <dt className="text-[#6B6258]">自定义替换与备份</dt>
                  <dd className="col-span-2 text-[#1C1917]">
                    每张卡牌均附完整风格锁定 Prompt 备份，并支持点击任意卡片上传本地 3:4 自定义原画实时替换
                  </dd>
                </div>
                <div className="py-3.5 grid grid-cols-3 gap-4">
                  <dt className="text-[#6B6258]">后续形态延展</dt>
                  <dd className="col-span-2 text-[#1C1917]">
                    已预留完整稀有度权重、月龄标签与正误实操清单，可直接导出 JSON/CSV 接入抽卡网页、小程序或 App
                  </dd>
                </div>
              </dl>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    downloadRasterImage(
                      OFFICIAL_CARD_BACK.imageUrl,
                      'AAP守护卡_典藏星空卡背_896x1200.jpg'
                    )
                  }
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-[#1E3A5F] text-white hover:bg-[#162C49] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  下载高清卡背图
                </button>
                <button
                  type="button"
                  onClick={() => setShowExportModal(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg border border-[#CFC5B2] bg-[#FBF9F5] text-[#292524] hover:bg-white transition-colors whitespace-nowrap cursor-pointer"
                >
                  打开导出与提示词面板
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Museum Footer */}
      <footer className="border-t border-[#E5DEC9] bg-[#F2ECE1] py-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6B6258]">
          <p>
            内容参考：《美国儿科学会育儿百科（第8版 · 2024 · 0–5岁）》 · 仅供科学育儿科普参考，急重症请及时就医
          </p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setShowPackModal(true)}
              className="hover:text-[#1C1917] transition-colors cursor-pointer"
            >
              试抽卡包
            </button>
            <button
              type="button"
              onClick={() => setPrintMode(true)}
              className="hover:text-[#1C1917] transition-colors cursor-pointer"
            >
              打印排版
            </button>
            <button
              type="button"
              onClick={() => setShowExportModal(true)}
              className="hover:text-[#1C1917] transition-colors cursor-pointer"
            >
              导出数据
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      {selectedCard && (
        <CardLightbox
          card={selectedCard}
          customImageUrl={customImages[selectedCard.id]}
          currentIndex={
            selectedIndex >= 0
              ? selectedIndex
              : AAP_CARDS.findIndex((c) => c.id === selectedCard.id)
          }
          totalCount={
            selectedIndex >= 0 ? filteredCards.length : AAP_CARDS.length
          }
          onClose={() => setSelectedCardId(null)}
          onPrev={handlePrevCard}
          onNext={handleNextCard}
          onUploadCustomImage={handleUploadCustomImage}
          onRemoveCustomImage={handleRemoveCustomImage}
        />
      )}

      {showPackModal && (
        <PackDrawModal
          cards={AAP_CARDS}
          customImages={customImages}
          onClose={() => setShowPackModal(false)}
          onInspectCard={(card) => {
            setShowPackModal(false);
            setSelectedCardId(card.id);
          }}
        />
      )}

      {showExportModal && (
        <ExportStudioModal
          cards={AAP_CARDS}
          customImages={customImages}
          onClose={() => setShowExportModal(false)}
          onOpenPrintSheet={() => setPrintMode(true)}
        />
      )}
    </div>
  );
}
