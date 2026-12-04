import React, { useMemo, useState } from 'react';
import { RefreshCw, X, Eye } from 'lucide-react';
import { OFFICIAL_CARD_BACK } from '../data/aapCards';
import type { GuardianCard } from '../types/card';
import {
  drawBoosterPack,
  isCardIllustrated,
  RARITY_META,
} from '../utils/deckLogic';
import { CardArtwork } from './CardArtwork';

interface PackDrawModalProps {
  cards: GuardianCard[];
  customImages: Record<string, string>;
  onClose: () => void;
  onInspectCard: (card: GuardianCard) => void;
}

export const PackDrawModal: React.FC<PackDrawModalProps> = ({
  cards,
  customImages,
  onClose,
  onInspectCard,
}) => {
  const [poolMode, setPoolMode] = useState<'illustrated' | 'all'>('illustrated');

  const activePool = useMemo(() => {
    if (poolMode === 'all') return cards;
    const ready = cards.filter((c) => isCardIllustrated(c, customImages));
    return ready.length >= 3 ? ready : cards;
  }, [cards, customImages, poolMode]);

  const [pack, setPack] = useState<GuardianCard[]>(() =>
    drawBoosterPack(activePool, 3)
  );
  const [revealed, setRevealed] = useState<boolean[]>([false, false, false]);
  const [packCount, setPackCount] = useState(1);

  const allRevealed = revealed.every(Boolean);

  const handleToggleReveal = (idx: number) => {
    setRevealed((prev) => prev.map((v, i) => (i === idx ? true : v)));
  };

  const handleRevealAll = () => {
    setRevealed([true, true, true]);
  };

  const handleDrawAgain = (nextPool: GuardianCard[] = activePool) => {
    setPack(drawBoosterPack(nextPool, 3));
    setRevealed([false, false, false]);
    setPackCount((c) => c + 1);
  };

  const handleSwitchPool = (mode: 'illustrated' | 'all') => {
    setPoolMode(mode);
    const nextPool =
      mode === 'all'
        ? cards
        : cards.filter((c) => isCardIllustrated(c, customImages));
    handleDrawAgain(nextPool.length >= 3 ? nextPool : cards);
  };

  const illustratedTotal = useMemo(
    () => cards.filter((c) => isCardIllustrated(c, customImages)).length,
    [cards, customImages]
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/80 backdrop-blur-xs p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="卡包试抽预览"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-4xl bg-[#FBF9F5] border border-[#DFD7C8] rounded-xl shadow-2xl overflow-hidden my-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 border-b border-[#E5DEC9] bg-[#F5F0E6]">
          <div>
            <h2 className="text-lg font-editorial font-bold text-[#1C1917]">
              典藏卡包 · 抽卡手感预览
            </h2>
            <p className="text-xs text-[#6B6258] mt-0.5">
              第 <span className="font-mono tabular-nums">{packCount}</span> 包 · 当前卡池{' '}
              <span className="font-mono tabular-nums">{activePool.length}</span> 张，每包 3 张保底 1 张 SUPER RARE 及以上
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-[#D8CEBC] bg-[#FBF9F5] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => handleSwitchPool('illustrated')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  poolMode === 'illustrated'
                    ? 'bg-[#1E3A5F] text-white'
                    : 'text-[#574F46] hover:text-[#1C1917]'
                }`}
              >
                仅已完稿原画 ({illustratedTotal})
              </button>
              <button
                type="button"
                onClick={() => handleSwitchPool('all')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  poolMode === 'all'
                    ? 'bg-[#1E3A5F] text-white'
                    : 'text-[#574F46] hover:text-[#1C1917]'
                }`}
              >
                全套卡池 ({cards.length})
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="关闭试抽窗口"
              className="p-2 rounded-lg border border-[#D8CEBC] text-[#3F3831] hover:bg-[#ECE5D8] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-8 bg-[#EFEAE0]">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {pack.map((card, idx) => {
              const isOpen = revealed[idx];
              const rarityInfo = RARITY_META[card.rarity];
              return (
                <div key={`${packCount}-${card.id}`} className="flex flex-col items-center">
                  <button
                    type="button"
                    onClick={() => (isOpen ? onInspectCard(card) : handleToggleReveal(idx))}
                    aria-label={
                      isOpen
                        ? `查看已翻开的卡牌 ${card.id} ${card.title}`
                        : `翻开第 ${idx + 1} 张卡牌`
                    }
                    className="group w-full max-w-[240px] aspect-[3/4] card-perspective focus-visible:outline-2 focus-visible:outline-[#1E3A5F] rounded-[16px] cursor-pointer"
                  >
                    <div
                      className="relative w-full h-full card-transform-3d"
                      style={{
                        transform: isOpen ? 'rotateY(180deg)' : 'rotateY(0deg)',
                      }}
                    >
                      {/* Unrevealed: Official Card Back */}
                      <div className="absolute inset-0 card-face rounded-[16px] overflow-hidden shadow-lg ring-1 ring-black/15 group-hover:-translate-y-1 transition-transform bg-[#0F1E3A]">
                        <img
                          src={OFFICIAL_CARD_BACK.imageUrl}
                          alt="点击翻开守护卡"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>

                      {/* Revealed: Card Front */}
                      <div className="absolute inset-0 card-face card-face-back rounded-[16px] overflow-hidden shadow-xl ring-1 ring-black/15 bg-[#1C1917]">
                        <CardArtwork
                          card={card}
                          customImageUrl={customImages[card.id]}
                        />
                      </div>
                    </div>
                  </button>

                  <div className="mt-3 text-center min-h-[44px]">
                    {isOpen ? (
                      <>
                        <p className="text-xs font-medium text-[#8B5E2A]">
                          {rarityInfo.stars} {card.rarity} · {card.id}
                        </p>
                        <p className="text-sm font-semibold text-[#1C1917] mt-0.5">
                          {card.title}
                        </p>
                      </>
                    ) : (
                      <p className="text-xs text-[#6B6258] pt-2">
                        点击翻开第 {idx + 1} 张
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 pt-5 border-t border-[#DFD7C8] flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#6B6258]">
              翻开后点击任意卡牌即可查看完整 AAP 循证解析与下载单卡图。
            </p>
            <div className="flex items-center gap-3">
              {!allRevealed && (
                <button
                  type="button"
                  onClick={handleRevealAll}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg border border-[#CFC5B2] bg-[#FBF9F5] text-[#292524] hover:bg-white transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  全部翻开
                </button>
              )}
              <button
                type="button"
                onClick={() => handleDrawAgain()}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-[#1E3A5F] text-white hover:bg-[#162C49] transition-colors whitespace-nowrap cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                再抽一包
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
