import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  RotateCw,
  X,
  Check,
  AlertCircle,
  Copy,
  Upload,
  Trash2,
} from 'lucide-react';
import { OFFICIAL_CARD_BACK } from '../data/aapCards';
import type { GuardianCard } from '../types/card';
import { downloadCardAsset, downloadRasterImage } from '../utils/cardExporter';
import { buildStyleLockedPrompt, RARITY_META } from '../utils/deckLogic';
import { normalizeUploadedCardFile } from '../utils/customCardStore';
import { CardArtwork } from './CardArtwork';

interface CardLightboxProps {
  card: GuardianCard;
  customImageUrl?: string;
  currentIndex: number;
  totalCount: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onUploadCustomImage: (cardId: string, dataUrl: string) => Promise<void>;
  onRemoveCustomImage: (cardId: string) => Promise<void>;
}

export const CardLightbox: React.FC<CardLightboxProps> = ({
  card,
  customImageUrl,
  currentIndex,
  totalCount,
  onClose,
  onPrev,
  onNext,
  onUploadCustomImage,
  onRemoveCustomImage,
}) => {
  const [flipped, setFlipped] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadStatus, setDownloadStatus] = useState<'idle' | 'done' | 'error'>('idle');
  const [promptCopied, setPromptCopied] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const resolvedUrl = customImageUrl ?? card.imageUrl;
  const isIllustrated = Boolean(resolvedUrl);

  useEffect(() => {
    setFlipped(false);
    setDownloadStatus('idle');
    setPromptCopied(false);
    setUploadError(null);
  }, [card.id]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
      if (e.key === ' ') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'BUTTON') {
          e.preventDefault();
          setFlipped((f) => !f);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, onPrev, onNext]);

  const rarityInfo = RARITY_META[card.rarity];

  const handleDownload = async () => {
    setDownloading(true);
    setDownloadStatus('idle');
    try {
      if (flipped) {
        await downloadRasterImage(
          OFFICIAL_CARD_BACK.imageUrl,
          'AAP守护卡_典藏星空卡背.jpg'
        );
      } else {
        await downloadCardAsset(card, resolvedUrl);
      }
      setDownloadStatus('done');
      window.setTimeout(() => setDownloadStatus('idle'), 2200);
    } catch {
      setDownloadStatus('error');
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(buildStyleLockedPrompt(card));
      setPromptCopied(true);
      window.setTimeout(() => setPromptCopied(false), 2200);
    } catch {
      setPromptCopied(false);
    }
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    try {
      const normalized = await normalizeUploadedCardFile(file);
      await onUploadCustomImage(card.id, normalized);
      setFlipped(false);
    } catch {
      setUploadError('图片导入失败，请选择有效的 JPG/PNG/WebP 图片文件。');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const artStatusText = customImageUrl
    ? '已导入本地原画（896×1200）'
    : card.artMode === 'raster_original'
    ? '原始典藏原画（896×1200）'
    : card.artMode === 'raster_generated'
    ? '同款新绘原画（896×1200）'
    : '百科文案定稿 · 待绘同款原画';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/75 backdrop-blur-xs p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={`卡牌详情：${card.id} ${card.title}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-5xl bg-[#FBF9F5] border border-[#DFD7C8] rounded-xl shadow-2xl overflow-hidden my-auto">
        {/* Top museum accession bar */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#E5DEC9] bg-[#F5F0E6]">
          <div className="flex items-center gap-3 text-xs text-[#6B6258] min-w-0">
            <span className="font-mono font-semibold text-[#1C1917] tabular-nums shrink-0">
              {card.id}
            </span>
            <span aria-hidden="true">/</span>
            <span className="truncate">{card.aapChapter}</span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span className="hidden sm:inline font-mono tabular-nums shrink-0">
              {currentIndex + 1} / {totalCount}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onPrev}
              aria-label="查看上一张卡牌"
              className="p-2 rounded-lg border border-[#D8CEBC] text-[#3F3831] hover:bg-[#ECE5D8] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onNext}
              aria-label="查看下一张卡牌"
              className="p-2 rounded-lg border border-[#D8CEBC] text-[#3F3831] hover:bg-[#ECE5D8] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭卡牌详情"
              className="p-2 rounded-lg border border-[#D8CEBC] text-[#3F3831] hover:bg-[#ECE5D8] transition-colors ml-1 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main 2-column content: Artwork Stage + Clinical Accession Dossier */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left: 3:4 Card Stage with 3D Flip */}
          <div className="lg:col-span-5 bg-[#EFEAE0] p-6 sm:p-8 flex flex-col items-center justify-center border-b lg:border-b-0 lg:border-r border-[#E5DEC9]">
            <div className="w-full max-w-[320px] aspect-[3/4] card-perspective">
              <div
                className="relative w-full h-full card-transform-3d"
                style={{
                  transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                }}
              >
                {/* Front Face */}
                <div className="absolute inset-0 card-face rounded-[18px] overflow-hidden shadow-xl ring-1 ring-black/10 bg-[#1C1917]">
                  <CardArtwork card={card} customImageUrl={customImageUrl} />
                </div>

                {/* Back Face */}
                <div className="absolute inset-0 card-face card-face-back rounded-[18px] overflow-hidden shadow-xl ring-1 ring-black/10 bg-[#0F1E3A]">
                  <img
                    src={OFFICIAL_CARD_BACK.imageUrl}
                    alt={OFFICIAL_CARD_BACK.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Hidden file input for custom artwork import */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelected}
              className="hidden"
              aria-label={`为 ${card.id} 上传原画图片`}
            />

            {/* Stage actions */}
            <div className="mt-6 flex items-center gap-2.5 w-full max-w-[320px]">
              <button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-medium rounded-lg border border-[#CFC5B2] bg-[#FBF9F5] text-[#292524] hover:bg-white transition-colors whitespace-nowrap cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5" />
                {flipped ? '翻回正面' : '翻转看卡背'}
              </button>

              {flipped || isIllustrated ? (
                <button
                  type="button"
                  onClick={handleDownload}
                  disabled={downloading}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-medium rounded-lg bg-[#1E3A5F] text-white hover:bg-[#162C49] disabled:opacity-60 transition-colors whitespace-nowrap cursor-pointer"
                >
                  {downloadStatus === 'done' ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      已开始下载
                    </>
                  ) : downloadStatus === 'error' ? (
                    <>
                      <AlertCircle className="w-3.5 h-3.5" />
                      导出重试
                    </>
                  ) : (
                    <>
                      <Download className="w-3.5 h-3.5" />
                      {downloading ? '导出中...' : flipped ? '下载卡背图' : '下载高清图'}
                    </>
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleCopyPrompt}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-medium rounded-lg bg-[#1E3A5F] text-white hover:bg-[#162C49] transition-colors whitespace-nowrap cursor-pointer"
                >
                  {promptCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      提示词已复制
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      复制绘卡提示词
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Secondary artwork import / replace row */}
            <div className="mt-2.5 flex items-center justify-center gap-3 w-full max-w-[320px]">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="inline-flex items-center gap-1.5 text-xs text-[#4A423B] hover:text-[#1E3A5F] transition-colors cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                {uploading
                  ? '正在裁切导入...'
                  : isIllustrated
                  ? '替换本地原画图'
                  : '上传本地原画图'}
              </button>

              {customImageUrl && (
                <>
                  <span aria-hidden="true" className="text-[#CFC5B2]">·</span>
                  <button
                    type="button"
                    onClick={() => onRemoveCustomImage(card.id)}
                    className="inline-flex items-center gap-1 text-xs text-[#9A3412] hover:text-[#7C2D12] transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    恢复默认
                  </button>
                </>
              )}
            </div>

            {uploadError && (
              <p className="mt-2 text-xs text-[#9A3412] text-center">{uploadError}</p>
            )}

            <p className="mt-3 text-[11px] text-[#787066] text-center">
              规格 896 × 1200 px (3:4 满版) · 按空格键快速翻转
            </p>
          </div>

          {/* Right: Editorial AAP Knowledge Dossier */}
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between max-h-[75vh] overflow-y-auto">
            <div>
              {/* Unboxed quiet metadata line */}
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B6258]">
                <span className="font-medium text-[#8B5E2A]">
                  {rarityInfo.stars} {card.rarity}
                </span>
                <span aria-hidden="true">·</span>
                <span>{card.category}</span>
                <span aria-hidden="true">·</span>
                <span>适用：{card.ageStage}</span>
                <span aria-hidden="true">·</span>
                <span>{artStatusText}</span>
              </div>

              <h2 className="mt-2 text-2xl sm:text-3xl font-editorial font-bold text-[#1C1917] tracking-tight">
                {card.title}
              </h2>

              <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#3F3831]">
                {card.cardBody}
              </p>

              {/* Accession metadata hairline divider */}
              <div className="my-5 border-t border-[#E5DEC9]" />

              {/* Clinical Principle */}
              <div>
                <h3 className="text-sm font-semibold text-[#1C1917]">
                  AAP 循证原理
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4A423B]">
                  {card.whyItMatters}
                </p>
              </div>

              {/* Do vs Don't Two-Column Clinical Table */}
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6 pt-5 border-t border-[#E5DEC9]">
                <div>
                  <h4 className="text-xs font-semibold tracking-wider text-[#265C3E]">
                    推荐做法
                  </h4>
                  <ul className="mt-2.5 space-y-2 text-sm text-[#3A342E] leading-relaxed">
                    {card.doList.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-[#265C3E] font-mono text-xs mt-1 shrink-0">
                          {idx + 1}.
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="text-xs font-semibold tracking-wider text-[#9A3412]">
                    高危误区与禁忌
                  </h4>
                  <ul className="mt-2.5 space-y-2 text-sm text-[#3A342E] leading-relaxed">
                    {card.dontList.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-[#9A3412] font-mono text-xs mt-1 shrink-0">
                          ×
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Art direction brief for draft cards */}
              {!isIllustrated && (
                <div className="mt-6 pt-5 border-t border-[#E5DEC9]">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs font-semibold tracking-wider text-[#6B5A40]">
                      同款原画画面脚本（待绘批次）
                    </h4>
                    <button
                      type="button"
                      onClick={handleCopyPrompt}
                      className="text-xs font-medium text-[#1E3A5F] hover:underline cursor-pointer"
                    >
                      {promptCopied ? '已复制完整提示词' : '复制完整提示词'}
                    </button>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#574F46]">
                    {card.illustrationBrief}
                  </p>
                </div>
              )}
            </div>

            {/* Footer keywords & source citation */}
            <div className="mt-6 pt-4 border-t border-[#E5DEC9] flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B6258]">
              <span>关键词：{card.keywords.join(' · ')}</span>
              <span className="font-mono text-[11px]">
                美国儿科学会育儿百科 (0–5岁)
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
