import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  FileJson,
  FileSpreadsheet,
  FileText,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  BLUEPRINT_CHAPTERS,
  BLUEPRINT_ENTRIES,
  BOOK_PARTS,
} from '../data/aapBlueprint';
import type {
  BlueprintAgeStage,
  BlueprintEntry,
  BlueprintFilterState,
  BlueprintStatusFilter,
  BookChapterId,
  BookPartId,
} from '../types/blueprint';
import {
  computeBlueprintStats,
  filterBlueprintEntries,
  formatBlueprintEntrySnippet,
  serializeBlueprintToCsv,
  serializeBlueprintToJson,
  serializeBlueprintToMarkdown,
} from '../utils/blueprintLogic';
import { RARITY_META, RARITY_ORDER } from '../utils/deckLogic';
import { downloadTextFile } from '../utils/cardExporter';

interface BlueprintFrameworkSectionProps {
  onOpenCard: (cardId: string) => void;
}

const BLUEPRINT_AGE_STAGES: BlueprintAgeStage[] = [
  '孕晚期',
  '0-1月',
  '0-6月',
  '6-12月',
  '0-12月',
  '1-3岁',
  '3-5岁',
  '0-5岁全阶段',
];

export const BlueprintFrameworkSection: React.FC<
  BlueprintFrameworkSectionProps
> = ({ onOpenCard }) => {
  const [filter, setFilter] = useState<BlueprintFilterState>({
    partId: 'all',
    chapterId: 'all',
    status: 'all',
    rarity: 'all',
    ageStage: 'all',
    searchQuery: '',
  });
  const [expandedChapters, setExpandedChapters] = useState<
    Record<string, boolean>
  >({
    ch01_prenatal_birth: true,
    ch02_newborn_care: true,
  });
  const [expandedEntryCode, setExpandedEntryCode] = useState<string | null>(
    'E-001'
  );
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [recentExport, setRecentExport] = useState<string | null>(null);

  const stats = useMemo(
    () => computeBlueprintStats(BLUEPRINT_ENTRIES, BLUEPRINT_CHAPTERS),
    []
  );

  const filteredEntries = useMemo(
    () => filterBlueprintEntries(BLUEPRINT_ENTRIES, filter),
    [filter]
  );

  const visibleChapters = useMemo(() => {
    const grouped = new Map<BookChapterId, BlueprintEntry[]>();
    for (const entry of filteredEntries) {
      const list = grouped.get(entry.chapterId) ?? [];
      list.push(entry);
      grouped.set(entry.chapterId, list);
    }
    return BLUEPRINT_CHAPTERS.filter((ch) => grouped.has(ch.id)).map((ch) => ({
      meta: ch,
      entries: grouped.get(ch.id) ?? [],
    }));
  }, [filteredEntries]);

  const chaptersForPartNav = useMemo(() => {
    if (filter.partId === 'all') return BLUEPRINT_CHAPTERS;
    return BLUEPRINT_CHAPTERS.filter((ch) => ch.partId === filter.partId);
  }, [filter.partId]);

  const hasActiveFilter =
    filter.partId !== 'all' ||
    filter.chapterId !== 'all' ||
    filter.status !== 'all' ||
    filter.rarity !== 'all' ||
    filter.ageStage !== 'all' ||
    filter.searchQuery.trim().length > 0;

  const autoExpandAll =
    filter.chapterId !== 'all' ||
    filter.searchQuery.trim().length > 0 ||
    filter.rarity !== 'all' ||
    filter.ageStage !== 'all';

  const allChaptersExpanded = useMemo(() => {
    if (visibleChapters.length === 0) return false;
    return visibleChapters.every(({ meta }) => expandedChapters[meta.id]);
  }, [visibleChapters, expandedChapters]);

  const handleToggleAllChapters = () => {
    if (allChaptersExpanded) {
      setExpandedChapters({});
    } else {
      const next: Record<string, boolean> = {};
      for (const { meta } of visibleChapters) {
        next[meta.id] = true;
      }
      setExpandedChapters(next);
    }
  };

  const handleSelectPart = (partId: BookPartId | 'all') => {
    setFilter((prev) => ({
      ...prev,
      partId,
      chapterId: 'all',
    }));
  };

  const handleSelectChapter = (chapterId: BookChapterId | 'all') => {
    setFilter((prev) => ({
      ...prev,
      chapterId,
    }));
    if (chapterId !== 'all') {
      setExpandedChapters((prev) => ({ ...prev, [chapterId]: true }));
    }
  };

  const resetFilters = () => {
    setFilter({
      partId: 'all',
      chapterId: 'all',
      status: 'all',
      rarity: 'all',
      ageStage: 'all',
      searchQuery: '',
    });
  };

  const flashExport = (key: string) => {
    setRecentExport(key);
    window.setTimeout(() => setRecentExport(null), 2400);
  };

  const handleExportCsv = () => {
    const csv = serializeBlueprintToCsv(BLUEPRINT_ENTRIES, BLUEPRINT_CHAPTERS);
    downloadTextFile(
      csv,
      'AAP_育儿百科第8版_全书280张词条框架审校表.csv',
      'text/csv;charset=utf-8'
    );
    flashExport('csv');
  };

  const handleExportMarkdown = () => {
    const md = serializeBlueprintToMarkdown(
      BLUEPRINT_ENTRIES,
      BLUEPRINT_CHAPTERS
    );
    downloadTextFile(
      md,
      'AAP_育儿百科第8版_全书280张完整词条大纲.md',
      'text/markdown;charset=utf-8'
    );
    flashExport('md');
  };

  const handleExportJson = () => {
    const json = serializeBlueprintToJson(
      BLUEPRINT_ENTRIES,
      BLUEPRINT_CHAPTERS
    );
    downloadTextFile(
      json,
      'AAP_育儿百科第8版_全书280张词条框架.json',
      'application/json;charset=utf-8'
    );
    flashExport('json');
  };

  const handleCopyEntry = async (
    entry: BlueprintEntry,
    chapterTitle: string
  ) => {
    const text = formatBlueprintEntrySnippet(entry, chapterTitle);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCode(entry.code);
      window.setTimeout(() => setCopiedCode(null), 2000);
    } catch {
      // Clipboard fallback ignored silently if blocked
    }
  };

  const statusOptions: { value: BlueprintStatusFilter; label: string }[] = [
    { value: 'all', label: `全部词条 (${stats.total})` },
    { value: 'illustrated', label: `已完稿原画 (${stats.illustrated})` },
    { value: 'planned', label: `扩展规划 (${stats.planned})` },
  ];

  const coveragePercent = ((stats.illustrated / stats.total) * 100).toFixed(1);

  return (
    <section
      id="blueprint"
      className="border-t border-[#E5DEC9] bg-[#F8F5EE] py-16 lg:py-20 scroll-mt-16"
    >
      <div className="max-w-7xl mx-auto px-6">
        {/* Editorial Masthead + Export Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#DFD7C8]">
          <div className="max-w-2xl">
            <p className="text-xs tracking-wider text-[#8B5E2A] font-medium">
              全书无遗漏编目蓝图 · Caring for Your Baby and Young Child (8th Ed. · 2024)
            </p>
            <h2
              className="mt-1.5 text-2xl sm:text-3xl font-editorial font-bold text-[#1C1917]"
              style={{ textWrap: 'balance' }}
            >
              全书 280 张完整词条框架（14 大篇章 × 20 张）
            </h2>
            <p className="mt-2.5 text-sm text-[#574F46] leading-relaxed">
              按《美国儿科学会育儿百科（第8版）》上下两篇完整目录拆解为 280 条独立可制卡词条，涵盖孕晚期备产、新生儿初护、喂养睡眠、0–5 岁发育、情绪管教与全科疾病急救；已完稿的 72 张原画（NO.01–NO.72）已 1:1 映射关联，点击即可直达原画。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-[#1E3A5F] text-white hover:bg-[#162C49] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {recentExport === 'csv' ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <FileSpreadsheet className="w-3.5 h-3.5" />
              )}
              {recentExport === 'csv' ? '已下载 CSV' : '导出 280 词条 CSV'}
            </button>
            <button
              type="button"
              onClick={handleExportMarkdown}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-[#CFC5B2] bg-[#FBF9F5] text-[#292524] hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {recentExport === 'md' ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <FileText className="w-3.5 h-3.5" />
              )}
              {recentExport === 'md' ? '已下载大纲' : '导出 Markdown 总纲'}
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-[#CFC5B2] bg-[#FBF9F5] text-[#292524] hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {recentExport === 'json' ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <FileJson className="w-3.5 h-3.5" />
              )}
              {recentExport === 'json' ? '已下载 JSON' : '导出 JSON'}
            </button>
          </div>
        </div>

        {/* Full-Width Tabular KPI & Coverage Bar */}
        <div className="py-5 border-b border-[#DFD7C8] grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="text-xs text-[#6B6258]">全书编目总规模</p>
            <p className="mt-1 text-2xl font-editorial font-bold text-[#1C1917] tabular-nums">
              {stats.total} 张词条
            </p>
            <p className="mt-0.5 text-xs text-[#6B6258] tabular-nums">
              上篇 {stats.byPart.part1_growth.total} 张 · 下篇{' '}
              {stats.byPart.part2_health_safety.total} 张
            </p>
          </div>
          <div>
            <p className="text-xs text-[#6B6258]">已绘原画映射覆盖</p>
            <p className="mt-1 text-2xl font-editorial font-bold text-[#265C3E] tabular-nums">
              {stats.illustrated} / {stats.total}
            </p>
            <div className="mt-1.5 flex items-center gap-2">
              <div className="flex-1 h-1.5 bg-[#E5DEC9] rounded-full overflow-hidden max-w-[120px]">
                <div
                  className="h-full bg-[#265C3E]"
                  style={{ width: `${coveragePercent}%` }}
                />
              </div>
              <span className="text-xs font-mono text-[#574F46] tabular-nums">
                {coveragePercent}%
              </span>
            </div>
          </div>
          <div>
            <p className="text-xs text-[#6B6258]">待扩展规划词条</p>
            <p className="mt-1 text-2xl font-editorial font-bold text-[#1C1917] tabular-nums">
              {stats.planned} 张
            </p>
            <p className="mt-0.5 text-xs text-[#6B6258]">
              含孕产初护、全科症状与早产慢病补全
            </p>
          </div>
          <div>
            <p className="text-xs text-[#6B6258]">全书稀有度规划分布</p>
            <p className="mt-1.5 text-sm font-semibold font-mono text-[#1C1917] tabular-nums">
              R {stats.byRarity.RARE} / SR {stats.byRarity['SUPER RARE']} / UR{' '}
              {stats.byRarity['ULTRA RARE']} / SEC{' '}
              {stats.byRarity['SECRET RARE']}
            </p>
            <p className="mt-1 text-xs text-[#6B6258]">
              14 篇均匀 20 张/篇 · 零重复词条
            </p>
          </div>
        </div>

        {/* Book Part Segmented Tabs */}
        <div className="mt-7 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div
            className="inline-flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="按全书上下篇筛选"
          >
            <button
              type="button"
              onClick={() => handleSelectPart('all')}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter.partId === 'all'
                  ? 'bg-[#1E3A5F] text-white'
                  : 'bg-[#EFEAE0] text-[#4A423B] hover:bg-[#E5DEC9]'
              }`}
            >
              全书 14 篇 ({stats.total})
            </button>
            {BOOK_PARTS.map((part) => (
              <button
                key={part.id}
                type="button"
                onClick={() => handleSelectPart(part.id)}
                className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter.partId === part.id
                    ? 'bg-[#1E3A5F] text-white'
                    : 'bg-[#EFEAE0] text-[#4A423B] hover:bg-[#E5DEC9]'
                }`}
              >
                {part.label} ({stats.byPart[part.id].total})
              </button>
            ))}
          </div>

          <div
            className="inline-flex rounded-lg border border-[#DCD3C2] bg-[#EFEAE0] p-0.5 text-xs self-start sm:self-auto"
            role="group"
            aria-label="按词条完稿状态筛选"
          >
            {statusOptions.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() =>
                  setFilter((prev) => ({ ...prev, status: opt.value }))
                }
                className={`px-3 py-1.5 rounded-md font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter.status === opt.value
                    ? 'bg-[#1E3A5F] text-white'
                    : 'text-[#4A423B] hover:text-[#1C1917]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* 14-Chapter Architectural Index Grid */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <button
            type="button"
            onClick={() => handleSelectChapter('all')}
            className={`text-left px-3.5 py-3 rounded-lg border transition-colors cursor-pointer ${
              filter.chapterId === 'all'
                ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                : 'border-[#E2DACB] bg-[#FBF9F5] text-[#1C1917] hover:border-[#B8AD99]'
            }`}
          >
            <div className="flex items-center justify-between text-[11px] font-mono tabular-nums opacity-80">
              <span>ALL CHAPTERS</span>
              <span>
                {filter.partId === 'all'
                  ? '280 张'
                  : `${stats.byPart[filter.partId].total} 张`}
              </span>
            </div>
            <p className="mt-1 text-xs font-semibold truncate">
              {filter.partId === 'all'
                ? '查看全部 14 大篇章目录'
                : '查看本篇全部 7 章目录'}
            </p>
          </button>

          {chaptersForPartNav.map((ch) => {
            const chStat = stats.byChapter[ch.id];
            const active = filter.chapterId === ch.id;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => handleSelectChapter(ch.id)}
                className={`text-left px-3.5 py-3 rounded-lg border transition-colors cursor-pointer ${
                  active
                    ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                    : 'border-[#E2DACB] bg-[#FBF9F5] text-[#1C1917] hover:border-[#B8AD99]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
                  <span className={active ? 'text-[#E5DEC9]' : 'text-[#8B5E2A]'}>
                    {ch.codeLabel} · {ch.range}
                  </span>
                  <span
                    className={
                      active
                        ? 'text-white/90'
                        : chStat.illustrated > 0
                        ? 'text-[#265C3E]'
                        : 'text-[#787066]'
                    }
                  >
                    已绘 {chStat.illustrated}/{chStat.total}
                  </span>
                </div>
                <p className="mt-1 text-xs font-semibold truncate">{ch.title}</p>
              </button>
            );
          })}
        </div>

        {/* Secondary Filter & Search Utility Row */}
        <div className="mt-5 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 pb-5 border-b border-[#E5DEC9]">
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

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
            <label htmlFor="blueprint-age-filter" className="sr-only">
              按词条适用阶段筛选
            </label>
            <select
              id="blueprint-age-filter"
              value={filter.ageStage}
              onChange={(e) =>
                setFilter((f) => ({
                  ...f,
                  ageStage: e.target.value as BlueprintAgeStage | 'all',
                }))
              }
              className="px-3 py-2 text-xs bg-[#FBF9F5] border border-[#DCD3C2] rounded-lg text-[#292524] focus:outline-none focus:border-[#1E3A5F]"
            >
              <option value="all">全部适用阶段</option>
              {BLUEPRINT_AGE_STAGES.map((stage) => (
                <option key={stage} value={stage}>
                  {stage}
                </option>
              ))}
            </select>

            <div className="relative flex-1 sm:w-64">
              <Search className="w-3.5 h-3.5 text-[#787066] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <label htmlFor="blueprint-search-input" className="sr-only">
                搜索全书 280 条词条
              </label>
              <input
                id="blueprint-search-input"
                type="text"
                value={filter.searchQuery}
                onChange={(e) =>
                  setFilter((f) => ({ ...f, searchQuery: e.target.value }))
                }
                placeholder="搜索 280 词条（如阿普加、肠套叠、CPR）"
                className="w-full pl-8 pr-8 py-2 text-xs bg-[#FBF9F5] border border-[#DCD3C2] rounded-lg text-[#1C1917] placeholder:text-[#968C80] focus:outline-none focus:border-[#1E3A5F]"
              />
              {filter.searchQuery && (
                <button
                  type="button"
                  onClick={() => setFilter((f) => ({ ...f, searchQuery: '' }))}
                  aria-label="清空词条搜索"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#787066] hover:text-[#1C1917] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {!autoExpandAll && visibleChapters.length > 1 && (
              <button
                type="button"
                onClick={handleToggleAllChapters}
                className="px-3 py-2 text-xs font-medium rounded-lg border border-[#DCD3C2] bg-[#FBF9F5] text-[#292524] hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {allChaptersExpanded ? '全部收起' : '展开全部 14 篇'}
              </button>
            )}

            {hasActiveFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="px-2.5 py-2 text-xs font-medium text-[#8B5E2A] hover:text-[#613E17] whitespace-nowrap shrink-0 cursor-pointer"
              >
                重置
              </button>
            )}
          </div>
        </div>

        {/* Result Count Line */}
        <div className="mt-4 flex items-center justify-between text-xs text-[#6B6258]">
          <span data-testid="blueprint-result-count" className="font-mono tabular-nums">
            当前显示 {filteredEntries.length} / {BLUEPRINT_ENTRIES.length} 条词条（涵盖{' '}
            {visibleChapters.length} 个篇章）
          </span>
          <span className="hidden sm:inline">
            点击任意词条展开 AAP 循证要点 · 标有 NO.xx 的已完稿词条可直接预览原画
          </span>
        </div>

        {/* Grouped Chapter Accordion Catalog */}
        {visibleChapters.length > 0 ? (
          <div className="mt-5 space-y-4" data-testid="blueprint-chapter-list">
            {visibleChapters.map(({ meta, entries }) => {
              const isOpen = autoExpandAll || Boolean(expandedChapters[meta.id]);
              const linkedInGroup = entries.filter((e) => e.linkedCardId).length;
              return (
                <div
                  key={meta.id}
                  className="rounded-xl border border-[#DFD7C8] bg-[#FBF9F5] overflow-hidden"
                >
                  {/* Chapter Accordion Header */}
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() =>
                      setExpandedChapters((prev) => ({
                        ...prev,
                        [meta.id]: !isOpen,
                      }))
                    }
                    className="w-full px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-left bg-[#F5F0E6] hover:bg-[#EFE8DA] transition-colors cursor-pointer"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      {isOpen ? (
                        <ChevronDown className="w-4 h-4 text-[#6B6258] mt-1 shrink-0" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-[#6B6258] mt-1 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B6258]">
                          <span className="font-mono font-semibold text-[#8B5E2A] tabular-nums">
                            {meta.codeLabel}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{meta.partLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {meta.range}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{meta.aapBookMapping}</span>
                        </div>
                        <h3 className="mt-1 text-base sm:text-lg font-editorial font-bold text-[#1C1917]">
                          {meta.title}
                        </h3>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 text-xs font-mono tabular-nums shrink-0 pl-7 sm:pl-0">
                      <span className="text-[#265C3E]">
                        已绘 {linkedInGroup}
                      </span>
                      <span aria-hidden="true" className="text-[#B8AD99]">
                        /
                      </span>
                      <span className="text-[#574F46]">
                        共 {entries.length} 条
                      </span>
                    </div>
                  </button>

                  {/* Chapter Entries Table-Style Rows */}
                  {isOpen && (
                    <div className="divide-y divide-[#EAE3D5]">
                      <div className="px-5 py-2.5 text-xs text-[#6B6258] bg-[#FBF9F5]">
                        {meta.summary}
                      </div>

                      {entries.map((entry) => {
                        const isExpanded = expandedEntryCode === entry.code;
                        const isLinked = Boolean(entry.linkedCardId);

                        return (
                          <div key={entry.code} className="bg-[#FBF9F5]">
                            <div className="px-5 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-2.5 hover:bg-white transition-colors">
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedEntryCode(
                                    isExpanded ? null : entry.code
                                  )
                                }
                                aria-expanded={isExpanded}
                                className="flex-1 text-left flex items-start gap-3.5 min-w-0 cursor-pointer"
                              >
                                <span className="font-mono text-xs font-semibold text-[#787066] tabular-nums pt-0.5 shrink-0 w-12">
                                  {entry.code}
                                </span>
                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                                    <span className="text-sm font-semibold text-[#1C1917]">
                                      {entry.title}
                                    </span>
                                    <span className="text-xs text-[#6B6258] flex flex-wrap items-center gap-1.5">
                                      <span>{entry.category}</span>
                                      <span aria-hidden="true">·</span>
                                      <span className="font-mono">
                                        {RARITY_META[entry.rarity].stars}{' '}
                                        {entry.rarity}
                                      </span>
                                      <span aria-hidden="true">·</span>
                                      <span>{entry.ageStage}</span>
                                      <span aria-hidden="true">·</span>
                                      <span
                                        className={
                                          isLinked
                                            ? 'text-[#265C3E] font-medium'
                                            : 'text-[#8B5E2A]'
                                        }
                                      >
                                        {isLinked
                                          ? `已完稿 ${entry.linkedCardId}`
                                          : '扩展规划'}
                                      </span>
                                    </span>
                                  </div>
                                  <p className="mt-1 text-xs text-[#574F46] line-clamp-1">
                                    {entry.corePoint}
                                  </p>
                                </div>
                              </button>

                              <div className="flex items-center gap-2 shrink-0 pl-15 md:pl-0">
                                {entry.linkedCardId ? (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onOpenCard(entry.linkedCardId!)
                                    }
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-[#265C3E]/35 bg-[#F2F7F4] text-[#1F4F35] hover:bg-[#E5F0EA] transition-colors whitespace-nowrap cursor-pointer"
                                  >
                                    查看原画 {entry.linkedCardId}
                                    <ExternalLink className="w-3 h-3" />
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setExpandedEntryCode(
                                        isExpanded ? null : entry.code
                                      )
                                    }
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-[#DCD3C2] bg-white text-[#4A423B] hover:border-[#8B5E2A] hover:text-[#1C1917] transition-colors whitespace-nowrap cursor-pointer"
                                  >
                                    {isExpanded ? '收起详情' : '词条详情'}
                                  </button>
                                )}
                              </div>
                            </div>

                            {/* Expanded Archival Detail Panel */}
                            {isExpanded && (
                              <div className="px-5 pb-4 pt-1 bg-white border-t border-[#F0EAE0]">
                                <div className="pl-0 md:pl-15 grid grid-cols-1 lg:grid-cols-12 gap-4 pt-2.5">
                                  <div className="lg:col-span-9 space-y-2 text-xs leading-relaxed">
                                    <p className="text-[#6B6258]">
                                      <span className="font-semibold text-[#1C1917]">
                                        AAP 原书锚点：
                                      </span>
                                      {meta.codeLabel} {meta.title}（
                                      {entry.aapSection}）
                                    </p>
                                    <p className="text-[#292524]">
                                      <span className="font-semibold text-[#1E3A5F]">
                                        核心循证要点：
                                      </span>
                                      {entry.corePoint}
                                    </p>
                                    <p className="text-[#4A423B]">
                                      <span className="font-semibold text-[#8B5E2A]">
                                        误区破除与实操底线：
                                      </span>
                                      {entry.mythOrAction}
                                    </p>
                                  </div>
                                  <div className="lg:col-span-3 flex flex-wrap lg:flex-col items-start lg:items-end justify-start gap-2">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleCopyEntry(entry, meta.title)
                                      }
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[#CFC5B2] bg-[#FBF9F5] text-[#292524] hover:bg-[#EFEAE0] transition-colors whitespace-nowrap cursor-pointer"
                                    >
                                      {copiedCode === entry.code ? (
                                        <>
                                          <Check className="w-3.5 h-3.5 text-[#265C3E]" />
                                          已复制词条
                                        </>
                                      ) : (
                                        <>
                                          <Copy className="w-3.5 h-3.5" />
                                          复制词条脚本
                                        </>
                                      )}
                                    </button>
                                    {entry.linkedCardId && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          onOpenCard(entry.linkedCardId!)
                                        }
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-[#1E3A5F] text-white hover:bg-[#162C49] transition-colors whitespace-nowrap cursor-pointer"
                                      >
                                        <Download className="w-3.5 h-3.5" />
                                        打开 {entry.linkedCardId} 3D 原画
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="mt-8 py-14 text-center border border-[#E5DEC9] rounded-xl bg-[#FBF9F5]">
            <p className="text-base font-editorial font-semibold text-[#1C1917]">
              未在 280 条全书框架中检索到匹配词条
            </p>
            <p className="mt-1.5 text-xs text-[#6B6258]">
              请尝试更换关键词，或重置筛选查看全部 14 篇 280 条百科词条。
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 px-4 py-2 text-xs font-medium rounded-lg bg-[#1E3A5F] text-white hover:bg-[#162C49] transition-colors cursor-pointer"
            >
              查看全部 280 条词条
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
