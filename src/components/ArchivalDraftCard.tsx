import React from 'react';
import type { CardBorderTheme, GuardianCard } from '../types/card';
import { RARITY_META } from '../utils/deckLogic';

interface ArchivalDraftCardProps {
  card: GuardianCard;
  className?: string;
}

const THEME_STYLES: Record<
  CardBorderTheme,
  {
    outerBg: string;
    accentLine: string;
    tagColor: string;
    emblemBg: string;
    isObsidian?: boolean;
  }
> = {
  emerald: {
    outerBg: 'linear-gradient(155deg, #21513F 0%, #15382B 100%)',
    accentLine: '#C6A15B',
    tagColor: '#225440',
    emblemBg: '#1D4938',
  },
  sapphire: {
    outerBg: 'linear-gradient(155deg, #1E3E68 0%, #132845 100%)',
    accentLine: '#C9A764',
    tagColor: '#1E3E68',
    emblemBg: '#19355A',
  },
  amethyst: {
    outerBg: 'linear-gradient(155deg, #4E316E 0%, #311C4A 100%)',
    accentLine: '#D1AC64',
    tagColor: '#4E316E',
    emblemBg: '#41275E',
  },
  obsidian: {
    outerBg: 'linear-gradient(155deg, #23211E 0%, #11100E 100%)',
    accentLine: '#DFB65F',
    tagColor: '#8B6520',
    emblemBg: '#1B1917',
    isObsidian: true,
  },
  amber: {
    outerBg: 'linear-gradient(155deg, #7D5320 0%, #523412 100%)',
    accentLine: '#DFBA73',
    tagColor: '#7A501E',
    emblemBg: '#6A4519',
  },
  rosewood: {
    outerBg: 'linear-gradient(155deg, #6E363A 0%, #4A2226 100%)',
    accentLine: '#D4AF6A',
    tagColor: '#6B3438',
    emblemBg: '#5C2C30',
  },
};

/**
 * Pure-typographic museum archival proof card for editorial draft cards (NO.28–NO.72).
 * Uses container-query units (cqw) so typography and double-gold Art Nouveau framing
 * scale proportionally at every viewport size with zero clipping and zero cartoon clipart.
 */
export const ArchivalDraftCard: React.FC<ArchivalDraftCardProps> = ({
  card,
  className = 'w-full h-full',
}) => {
  const theme = THEME_STYLES[card.borderTheme];
  const rarityInfo = RARITY_META[card.rarity];

  return (
    <div
      className={`relative select-none overflow-hidden ${className}`}
      style={{
        containerType: 'inline-size',
        background: theme.outerBg,
      }}
    >
      {/* Subtle outer metallic frame padding */}
      <div
        className="w-full h-full flex flex-col"
        style={{ padding: '4.5cqw' }}
      >
        {/* Outer fine gold hairline */}
        <div
          className="relative w-full h-full rounded-[3.2cqw] flex flex-col"
          style={{
            border: `0.55cqw solid ${theme.accentLine}`,
            padding: '1.6cqw',
          }}
        >
          {/* Inner cream archival parchment plate */}
          <div
            className="relative w-full h-full rounded-[2.2cqw] flex flex-col justify-between overflow-hidden"
            style={{
              background: theme.isObsidian
                ? 'linear-gradient(180deg, #FBF6EA 0%, #F4EBD7 100%)'
                : 'linear-gradient(180deg, #FCF8EF 0%, #F6EFE0 100%)',
              border: `0.35cqw solid ${theme.accentLine}99`,
              padding: '5.6cqw 6.2cqw 4.8cqw',
            }}
          >
            {/* Subtle corner hairline brackets */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-[2.4cqw] left-[2.4cqw] w-[4cqw] h-[4cqw] border-t border-l"
              style={{ borderColor: `${theme.accentLine}B0` }}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-[2.4cqw] right-[2.4cqw] w-[4cqw] h-[4cqw] border-t border-r"
              style={{ borderColor: `${theme.accentLine}B0` }}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-[2.4cqw] left-[2.4cqw] w-[4cqw] h-[4cqw] border-b border-l"
              style={{ borderColor: `${theme.accentLine}B0` }}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-[2.4cqw] right-[2.4cqw] w-[4cqw] h-[4cqw] border-b border-r"
              style={{ borderColor: `${theme.accentLine}B0` }}
            />

            {/* Header Block: Category + Accession ID + Title + Rarity */}
            <div className="text-center">
              <div
                className="flex items-center justify-center gap-[1.5cqw] font-medium tracking-[0.06em]"
                style={{
                  fontSize: '3.7cqw',
                  color: theme.tagColor,
                }}
              >
                <span>【{card.category}】</span>
                <span className="font-mono font-semibold tabular-nums">
                  {card.id}
                </span>
              </div>

              <h3
                className="font-editorial font-bold tracking-tight text-[#1C1917]"
                style={{
                  marginTop: '2.4cqw',
                  fontSize: card.title.length >= 9 ? '6.4cqw' : '7.1cqw',
                  lineHeight: 1.24,
                }}
              >
                {card.title}
              </h3>

              <div
                className="font-mono font-semibold tracking-[0.12em]"
                style={{
                  marginTop: '2.2cqw',
                  fontSize: '3.1cqw',
                  color: '#9B7024',
                }}
              >
                {rarityInfo.stars} {card.rarity} {rarityInfo.stars}
              </div>

              {/* Fine Art Nouveau diamond hairline rule */}
              <div
                className="flex items-center justify-center gap-[2.2cqw]"
                style={{ marginTop: '3.4cqw' }}
                aria-hidden="true"
              >
                <span
                  className="h-px flex-1"
                  style={{ backgroundColor: `${theme.accentLine}80` }}
                />
                <span
                  className="inline-block rotate-45"
                  style={{
                    width: '1.8cqw',
                    height: '1.8cqw',
                    backgroundColor: theme.accentLine,
                  }}
                />
                <span
                  className="h-px flex-1"
                  style={{ backgroundColor: `${theme.accentLine}80` }}
                />
              </div>
            </div>

            {/* Center Editorial Text Plate */}
            <div
              className="flex-1 flex flex-col justify-center"
              style={{ padding: '3cqw 0.5cqw' }}
            >
              <p
                className="text-[#2D2722] text-justify"
                style={{
                  fontSize: '4.15cqw',
                  lineHeight: 1.72,
                }}
              >
                {card.cardBody}
              </p>

              <p
                className="text-[#786A56] truncate"
                style={{
                  marginTop: '3.5cqw',
                  fontSize: '3.15cqw',
                }}
              >
                出处 · {card.aapChapter}
              </p>
            </div>

            {/* Footer Keywords & Archival Proof Colophon */}
            <div>
              <div
                className="border-t border-b text-center font-medium text-[#5B482C]"
                style={{
                  borderColor: `${theme.accentLine}66`,
                  padding: '2.2cqw 0',
                  fontSize: '3.45cqw',
                }}
              >
                {card.keywords.join(' · ')}
              </div>

              <div
                className="flex items-center justify-between text-[#8C7B63]"
                style={{
                  marginTop: '2.4cqw',
                  fontSize: '2.85cqw',
                }}
              >
                <span>文案定稿 · 待绘同款原画</span>
                <span className="font-mono tabular-nums">{card.ageStage}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
