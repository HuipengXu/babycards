import React, { useState } from 'react';
import { Download, Check, Copy } from 'lucide-react';
import type { GuardianCard } from '../types/card';
import { downloadCardAsset } from '../utils/cardExporter';
import { buildStyleLockedPrompt, RARITY_META } from '../utils/deckLogic';
import { CardArtwork } from './CardArtwork';

interface CardGridItemProps {
  card: GuardianCard;
  customImageUrl?: string;
  onSelect: (card: GuardianCard) => void;
}

export const CardGridItem: React.FC<CardGridItemProps> = ({
  card,
  customImageUrl,
  onSelect,
}) => {
  const [actionDone, setActionDone] = useState(false);
  const rarityInfo = RARITY_META[card.rarity];
  const resolvedUrl = customImageUrl ?? card.imageUrl;
  const isIllustrated = Boolean(resolvedUrl);

  const handleQuickAction = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      if (isIllustrated) {
        await downloadCardAsset(card, resolvedUrl);
      } else {
        const prompt = buildStyleLockedPrompt(card);
        await navigator.clipboard.writeText(prompt);
      }
      setActionDone(true);
      window.setTimeout(() => setActionDone(false), 1800);
    } catch {
      onSelect(card);
    }
  };

  const statusLabel = customImageUrl
    ? '已导入原画'
    : card.artMode === 'raster_original'
    ? '典藏原画'
    : card.artMode === 'raster_generated'
    ? '新绘原画'
    : '文案定稿 · 待绘';

  return (
    <article className="group flex flex-col">
      {/* Main interactive card face button */}
      <button
        type="button"
        onClick={() => onSelect(card)}
        aria-label={`查看卡牌 ${card.id} ${card.title}`}
        className="relative w-full aspect-[3/4] rounded-[14px] overflow-hidden bg-[#EBE5D9] shadow-xs ring-1 ring-black/8 transition-transform duration-200 ease-out group-hover:-translate-y-1 group-hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F] text-left cursor-pointer"
      >
        <CardArtwork card={card} customImageUrl={customImageUrl} />
      </button>

      {/* Clean unboxed museum accession caption underneath */}
      <div className="mt-3 flex items-start justify-between gap-2 px-0.5">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] text-[#6B6258] truncate">
            <span className="font-mono font-semibold text-[#1C1917] tabular-nums">
              {card.id}
            </span>
            <span aria-hidden="true">·</span>
            <span>{card.category}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#8B5E2A] font-medium truncate">
              {rarityInfo.stars} {card.rarity}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onSelect(card)}
            className="mt-0.5 text-sm font-semibold text-[#1C1917] hover:text-[#1E3A5F] transition-colors truncate block max-w-full text-left cursor-pointer"
          >
            {card.title}
          </button>
          <p className="mt-0.5 text-xs text-[#787066] truncate">
            {card.ageStage} · {statusLabel}
          </p>
        </div>

        <button
          type="button"
          onClick={handleQuickAction}
          aria-label={
            isIllustrated
              ? `下载卡牌 ${card.id} ${card.title}`
              : `复制卡牌 ${card.id} 同款绘卡提示词`
          }
          title={
            isIllustrated
              ? '下载 896×1200 单卡高清图'
              : '复制同款手绘风格提示词'
          }
          className="mt-0.5 p-2 rounded-lg border border-[#E2DACB] bg-[#FBF9F5] text-[#4A423B] hover:bg-[#1E3A5F] hover:text-white hover:border-[#1E3A5F] transition-colors shrink-0 cursor-pointer"
        >
          {actionDone ? (
            <Check className="w-3.5 h-3.5" />
          ) : isIllustrated ? (
            <Download className="w-3.5 h-3.5" />
          ) : (
            <Copy className="w-3.5 h-3.5" />
          )}
        </button>
      </div>
    </article>
  );
};
