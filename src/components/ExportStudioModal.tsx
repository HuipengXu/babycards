import React, { useMemo, useState } from 'react';
import {
  Archive,
  Download,
  FileJson,
  FileSpreadsheet,
  FileText,
  Loader2,
  Printer,
  X,
  Check,
} from 'lucide-react';
import { OFFICIAL_CARD_BACK } from '../data/aapCards';
import { BLUEPRINT_CHAPTERS, BLUEPRINT_ENTRIES } from '../data/aapBlueprint';
import type { GuardianCard } from '../types/card';
import {
  downloadAllCardsZip,
  downloadRasterImage,
  downloadTextFile,
  type ZipExportProgress,
} from '../utils/cardExporter';
import {
  isCardIllustrated,
  serializeDeckToCsv,
  serializeDeckToJson,
  serializePromptsToMarkdown,
} from '../utils/deckLogic';
import {
  serializeBlueprintToCsv,
  serializeBlueprintToMarkdown,
} from '../utils/blueprintLogic';

interface ExportStudioModalProps {
  cards: GuardianCard[];
  customImages: Record<string, string>;
  onClose: () => void;
  onOpenPrintSheet: () => void;
}

export const ExportStudioModal: React.FC<ExportStudioModalProps> = ({
  cards,
  customImages,
  onClose,
  onOpenPrintSheet,
}) => {
  const [recentAction, setRecentAction] = useState<string | null>(null);
  const [zipProgress, setZipProgress] = useState<ZipExportProgress | null>(null);
  const [zipError, setZipError] = useState<string | null>(null);

  const { illustratedCount, draftCards } = useMemo(() => {
    const drafts = cards.filter((c) => !isCardIllustrated(c, customImages));
    return {
      illustratedCount: cards.length - drafts.length,
      draftCards: drafts,
    };
  }, [cards, customImages]);

  const totalZipImages = illustratedCount + 1;

  const flashAction = (label: string) => {
    setRecentAction(label);
    window.setTimeout(() => setRecentAction(null), 2600);
  };

  const handleDownloadAllZip = async () => {
    if (zipProgress) return;
    setZipError(null);
    try {
      await downloadAllCardsZip(cards, customImages, (progress) => {
        setZipProgress(progress);
      });
      setZipProgress(null);
      flashAction('zip');
    } catch (err) {
      setZipProgress(null);
      setZipError(err instanceof Error ? err.message : '打包失败，请稍后重试');
    }
  };

  const handleExportJson = () => {
    const json = serializeDeckToJson(cards, customImages);
    downloadTextFile(
      json,
      `AAP_育儿守护卡_${cards.length}张百科全套数据.json`,
      'application/json;charset=utf-8'
    );
    flashAction('json');
  };

  const handleExportCsv = () => {
    const csv = serializeDeckToCsv(cards, customImages);
    downloadTextFile(
      csv,
      `AAP_育儿守护卡_${cards.length}张百科文案总表.csv`,
      'text/csv;charset=utf-8'
    );
    flashAction('csv');
  };

  const handleExportPrompts = () => {
    const targetCards = draftCards.length > 0 ? draftCards : cards;
    const md = serializePromptsToMarkdown(targetCards);
    downloadTextFile(
      md,
      `AAP_育儿守护卡_同款提示词_${targetCards.length}张.md`,
      'text/markdown;charset=utf-8'
    );
    flashAction('prompts');
  };

  const handleDownloadBack = async () => {
    await downloadRasterImage(
      OFFICIAL_CARD_BACK.imageUrl,
      'AAP守护卡_典藏星空卡背_896x1200.jpg'
    );
    flashAction('back');
  };

  const handleExportBlueprintCsv = () => {
    const csv = serializeBlueprintToCsv(BLUEPRINT_ENTRIES, BLUEPRINT_CHAPTERS);
    downloadTextFile(
      csv,
      'AAP_育儿百科第8版_全书280张词条框架审校表.csv',
      'text/csv;charset=utf-8'
    );
    flashAction('bp_csv');
  };

  const handleExportBlueprintMd = () => {
    const md = serializeBlueprintToMarkdown(
      BLUEPRINT_ENTRIES,
      BLUEPRINT_CHAPTERS
    );
    downloadTextFile(
      md,
      'AAP_育儿百科第8版_全书280张完整词条大纲.md',
      'text/markdown;charset=utf-8'
    );
    flashAction('bp_md');
  };

  const zipPercent = zipProgress
    ? Math.round((zipProgress.completed / Math.max(zipProgress.total, 1)) * 100)
    : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/75 backdrop-blur-xs p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="导出全套卡牌与开发数据"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl bg-[#FBF9F5] border border-[#DFD7C8] rounded-xl shadow-2xl overflow-hidden my-auto">
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#E5DEC9] bg-[#F5F0E6]">
          <div>
            <h2 className="text-lg font-editorial font-bold text-[#1C1917]">
              导出 72 张百科套卡资产与原图
            </h2>
            <p className="text-xs text-[#6B6258] mt-0.5">
              {draftCards.length === 0
                ? `全套 ${illustratedCount} 张高清正面原画 + 1 张星空卡背（共 ${totalZipImages} 张 JPG）已 100% 满卷完稿`
                : `已完稿高清原画 ${illustratedCount} 张 + 官方卡背 1 张 · 其余 ${draftCards.length} 张文案与绘卡脚本已定稿`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭导出窗口"
            className="p-2 rounded-lg border border-[#D8CEBC] text-[#3F3831] hover:bg-[#ECE5D8] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-3.5">
          {/* Option 0 (Primary): All 73 High-Res JPGs ZIP Archive */}
          <div className="p-4 rounded-lg border-2 border-[#1E3A5F]/30 bg-[#F4F7FA]">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <Archive className="w-5 h-5 text-[#1E3A5F] mt-0.5 shrink-0" />
                <div>
                  <h3 className="text-sm font-semibold text-[#1C1917]">
                    一键打包下载全部 {totalZipImages} 张高清 JPG 图片（ZIP 压缩包）
                  </h3>
                  <p className="text-xs text-[#524A42] mt-1 leading-relaxed">
                    包含全部 {illustratedCount} 张 896×1200 正面原图（按九大卷自动分目录命名）+ 1 张典藏星空卡背，解压即可在相册查看或发给印厂印制。
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleDownloadAllZip}
                disabled={zipProgress !== null}
                className="px-4 py-2 text-xs font-medium rounded-lg bg-[#1E3A5F] text-white hover:bg-[#162C49] disabled:opacity-70 transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer"
              >
                {zipProgress ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    {zipProgress.phase === 'packing'
                      ? '封装 ZIP...'
                      : `打包中 ${zipProgress.completed}/${zipProgress.total}`}
                  </>
                ) : recentAction === 'zip' ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    已下载 ZIP
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5" />
                    打包下载 ZIP
                  </>
                )}
              </button>
            </div>
            {zipProgress && (
              <div className="mt-3 pt-2.5 border-t border-[#1E3A5F]/15">
                <div className="flex items-center justify-between text-[11px] text-[#3F4E62] mb-1.5 font-mono tabular-nums">
                  <span>
                    {zipProgress.phase === 'packing'
                      ? '正在封装无损 ZIP 压缩包...'
                      : `正在收集高清 JPG 原图 (${zipProgress.completed} / ${zipProgress.total})`}
                  </span>
                  <span>{zipPercent}%</span>
                </div>
                <div className="w-full h-1.5 bg-[#DCE4EE] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#1E3A5F] transition-all duration-150"
                    style={{ width: `${zipPercent}%` }}
                  />
                </div>
              </div>
            )}
            {zipError && (
              <p className="mt-2.5 text-xs text-[#9E2A2B]">{zipError}</p>
            )}
          </div>

          {/* Option 1: JSON */}
          <div className="flex items-center justify-between gap-4 p-4 rounded-lg border border-[#E5DEC9] bg-white">
            <div className="flex items-start gap-3.5">
              <FileJson className="w-5 h-5 text-[#1E3A5F] mt-0.5 shrink-0" />
              <div>
                <h3 className="text-sm font-semibold text-[#1C1917]">
                  结构化 JSON 卡池数据（App / 网页 / 小程序直用）
                </h3>
                <p className="text-xs text-[#6B6258] mt-1 leading-relaxed">
                  包含全部 72 张（9 大卷）卡牌编号、稀有度、月龄、卡面文案、AAP 循证原理、正误实操清单与构图脚本。
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleExportJson}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-[#CFC5B2] bg-[#FBF9F5] text-[#292524] hover:bg-[#EFEAE0] transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer"
            >
              {recentAction === 'json' ? <Check className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
              {recentAction === 'json' ? '已下载' : '导出 JSON'}
            </button>
          </div>

          {/* Option 2: CSV */}
          <div className="flex items-center justify-between gap-4 p-4 rounded-lg border border-[#E5DEC9] bg-white">
            <div className="flex items-start gap-3.5">
              <FileSpreadsheet className="w-5 h-5 text-[#265C3E] mt-0.5 shrink-0" />
              <div>
                <h3 className="text-sm font-semibold text-[#1C1917]">
                  Excel / CSV 72 张全书文案审校表
                </h3>
                <p className="text-xs text-[#6B6258] mt-1 leading-relaxed">
                  含 UTF-8 编码签名，用 Excel 或 Numbers 直接打开，便于逐条审校文案、排期批次绘卡与团队协作。
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleExportCsv}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-[#CFC5B2] bg-[#FBF9F5] text-[#292524] hover:bg-[#EFEAE0] transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer"
            >
              {recentAction === 'csv' ? <Check className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
              {recentAction === 'csv' ? '已下载' : '导出 CSV'}
            </button>
          </div>

          {/* Option 2B: Full-Book 280-Card Framework */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg border border-[#E5DEC9] bg-white">
            <div className="flex items-start gap-3.5">
              <FileText className="w-5 h-5 text-[#8B5E2A] mt-0.5 shrink-0" />
              <div>
                <h3 className="text-sm font-semibold text-[#1C1917]">
                  全书 280 张完整词条框架（14 大篇章 · 含 72 张原画映射）
                </h3>
                <p className="text-xs text-[#6B6258] mt-1 leading-relaxed">
                  导出整本《美国儿科学会育儿百科（第8版）》280 条完整词条大纲，支持 Excel 审校表（CSV）与 Markdown 分章总纲。
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleExportBlueprintCsv}
                className="px-3 py-2 text-xs font-medium rounded-lg border border-[#CFC5B2] bg-[#FBF9F5] text-[#292524] hover:bg-[#EFEAE0] transition-colors whitespace-nowrap inline-flex items-center gap-1 cursor-pointer"
              >
                {recentAction === 'bp_csv' ? <Check className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
                {recentAction === 'bp_csv' ? '已下载' : '280 CSV'}
              </button>
              <button
                type="button"
                onClick={handleExportBlueprintMd}
                className="px-3 py-2 text-xs font-medium rounded-lg border border-[#CFC5B2] bg-[#FBF9F5] text-[#292524] hover:bg-[#EFEAE0] transition-colors whitespace-nowrap inline-flex items-center gap-1 cursor-pointer"
              >
                {recentAction === 'bp_md' ? <Check className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
                {recentAction === 'bp_md' ? '已下载' : '280 MD'}
              </button>
            </div>
          </div>

          {/* Option 3: Style-locked Prompts Markdown */}
          <div className="flex items-center justify-between gap-4 p-4 rounded-lg border border-[#E5DEC9] bg-white">
            <div className="flex items-start gap-3.5">
              <FileText className="w-5 h-5 text-[#8B5E2A] mt-0.5 shrink-0" />
              <div>
                <h3 className="text-sm font-semibold text-[#1C1917]">
                  批量同款画风绘卡提示词合集（Markdown）
                </h3>
                <p className="text-xs text-[#6B6258] mt-1 leading-relaxed">
                  {draftCards.length > 0
                    ? `导出剩余 ${draftCards.length} 张待绘卡的风格锁定 Prompt，严格对齐 NO.01–NO.72 复古鎏金绘本模板。`
                    : `全套 72 张原画已 100% 满卷完稿，可导出全集 ${cards.length} 张同款风格锁定 Prompt 备份。`}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleExportPrompts}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-[#CFC5B2] bg-[#FBF9F5] text-[#292524] hover:bg-[#EFEAE0] transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer"
            >
              {recentAction === 'prompts' ? <Check className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
              {recentAction === 'prompts' ? '已下载' : '导出提示词'}
            </button>
          </div>

          {/* Option 4: Official Card Back */}
          <div className="flex items-center justify-between gap-4 p-4 rounded-lg border border-[#E5DEC9] bg-white">
            <div className="flex items-start gap-3.5">
              <Download className="w-5 h-5 text-[#6B5A40] mt-0.5 shrink-0" />
              <div>
                <h3 className="text-sm font-semibold text-[#1C1917]">
                  下载官方星空鎏金卡背（896 × 1200 px）
                </h3>
                <p className="text-xs text-[#6B6258] mt-1 leading-relaxed">
                  全套 72 张卡牌通用背面高清原图；已完稿正面单卡可在图鉴中逐张下载。
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleDownloadBack}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-[#CFC5B2] bg-[#FBF9F5] text-[#292524] hover:bg-[#EFEAE0] transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer"
            >
              {recentAction === 'back' ? <Check className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
              {recentAction === 'back' ? '已下载' : '下载卡背'}
            </button>
          </div>

          {/* Option 5: A4 Print Sheet */}
          <div className="flex items-center justify-between gap-4 p-4 rounded-lg border border-[#E5DEC9] bg-white">
            <div className="flex items-start gap-3.5">
              <Printer className="w-5 h-5 text-[#5A3376] mt-0.5 shrink-0" />
              <div>
                <h3 className="text-sm font-semibold text-[#1C1917]">
                  A4 九宫格实体打印排版（支持已完稿原画 / 全部 72 张）
                </h3>
                <p className="text-xs text-[#6B6258] mt-1 leading-relaxed">
                  默认排布全部 {illustratedCount} 张已完稿高清原画（正好 {Math.ceil(illustratedCount / 9)} 页满格）+ 1 页通用卡背，也可一键切换全部 72 张。
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenPrintSheet();
              }}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-[#CFC5B2] bg-[#FBF9F5] text-[#292524] hover:bg-[#EFEAE0] transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              打开打印排版
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
