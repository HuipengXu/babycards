import React, { useMemo, useState } from 'react';
import { ArrowLeft, Printer } from 'lucide-react';
import { OFFICIAL_CARD_BACK } from '../data/aapCards';
import type { GuardianCard } from '../types/card';
import { isCardIllustrated } from '../utils/deckLogic';
import { CardArtwork } from './CardArtwork';

interface PrintSheetViewProps {
  cards: GuardianCard[];
  customImages: Record<string, string>;
  onExit: () => void;
}

export const PrintSheetView: React.FC<PrintSheetViewProps> = ({
  cards,
  customImages,
  onExit,
}) => {
  const [scope, setScope] = useState<'illustrated' | 'all'>('illustrated');

  const illustratedCards = useMemo(
    () => cards.filter((c) => isCardIllustrated(c, customImages)),
    [cards, customImages]
  );

  const activeCards = scope === 'illustrated' ? illustratedCards : cards;

  // Chunk into pages of 9 cards (3x3 A4 layout)
  const pages: GuardianCard[][] = [];
  for (let i = 0; i < activeCards.length; i += 9) {
    pages.push(activeCards.slice(i, i + 9));
  }

  return (
    <div className="min-h-screen bg-[#EFEAE0]">
      {/* Non-printable control bar */}
      <div className="no-print sticky top-0 z-30 bg-[#FBF9F5] border-b border-[#DFD7C8] px-6 py-4">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#3F3831] hover:text-[#1C1917] transition-colors whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              返回图鉴工作室
            </button>
            <span aria-hidden="true" className="text-[#CFC5B2]">|</span>
            <div className="inline-flex rounded-lg border border-[#D8CEBC] bg-[#F5F0E6] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setScope('illustrated')}
                className={`px-3 py-1 rounded-md font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  scope === 'illustrated'
                    ? 'bg-[#1E3A5F] text-white'
                    : 'text-[#574F46] hover:text-[#1C1917]'
                }`}
              >
                已完稿原画 ({illustratedCards.length} 张 · {Math.ceil(illustratedCards.length / 9)} 页)
              </button>
              <button
                type="button"
                onClick={() => setScope('all')}
                className={`px-3 py-1 rounded-md font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  scope === 'all'
                    ? 'bg-[#1E3A5F] text-white'
                    : 'text-[#574F46] hover:text-[#1C1917]'
                }`}
              >
                全套 72 张 ({Math.ceil(cards.length / 9)} 页)
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-[#1E3A5F] text-white hover:bg-[#162C49] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            打印或另存为 PDF
          </button>
        </div>
      </div>

      {/* A4 Sheets */}
      <div className="max-w-[920px] mx-auto py-8 px-4 space-y-10">
        {pages.map((pageCards, pageIndex) => (
          <section
            key={`${scope}-${pageIndex}`}
            className="bg-white p-6 sm:p-8 shadow-sm border border-[#DFD7C8] print:border-none print:shadow-none print:p-2 print-page-break"
          >
            <div className="flex items-center justify-between text-xs text-[#6B6258] mb-4 pb-2 border-b border-[#EAE3D5]">
              <span>美国儿科学会(AAP)育儿守护卡 · 实体裁切版</span>
              <span className="font-mono tabular-nums">
                正面第 {pageIndex + 1} / {pages.length} 页 · {pageCards[0].id} – {pageCards[pageCards.length - 1].id}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-3 sm:gap-4">
              {pageCards.map((card) => (
                <div
                  key={card.id}
                  className="aspect-[3/4] rounded-[10px] overflow-hidden border border-[#E5DEC9]"
                >
                  <CardArtwork
                    card={card}
                    customImageUrl={customImages[card.id]}
                  />
                </div>
              ))}
            </div>
          </section>
        ))}

        {/* Matching 3x3 Official Card Back Sheet */}
        <section className="bg-white p-6 sm:p-8 shadow-sm border border-[#DFD7C8] print:border-none print:shadow-none print:p-2">
          <div className="flex items-center justify-between text-xs text-[#6B6258] mb-4 pb-2 border-b border-[#EAE3D5]">
            <span>美国儿科学会(AAP)育儿守护卡 · 通用星空鎏金卡背</span>
            <span className="font-mono tabular-nums">双面打印背页（3 × 3 对齐）</span>
          </div>
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            {Array.from({ length: 9 }).map((_, idx) => (
              <div
                key={idx}
                className="aspect-[3/4] rounded-[10px] overflow-hidden border border-[#E5DEC9]"
              >
                <img
                  src={OFFICIAL_CARD_BACK.imageUrl}
                  alt="星空鎏金卡背"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
