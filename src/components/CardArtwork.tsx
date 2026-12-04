import React, { useEffect, useState } from 'react';
import type { GuardianCard } from '../types/card';
import { ArchivalDraftCard } from './ArchivalDraftCard';

interface CardArtworkProps {
  card: GuardianCard;
  customImageUrl?: string;
  className?: string;
}

/**
 * Renders either the high-res illustrated card artwork (built-in NO.01–NO.27 or user-uploaded)
 * or the refined typographic Art Nouveau archival proof card (NO.28–NO.72).
 */
export const CardArtwork: React.FC<CardArtworkProps> = ({
  card,
  customImageUrl,
  className = 'w-full h-full object-cover',
}) => {
  const resolvedUrl = customImageUrl ?? card.imageUrl;
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [resolvedUrl]);

  if (resolvedUrl && !imgFailed) {
    return (
      <img
        src={resolvedUrl}
        alt={`${card.id} ${card.category} ${card.title}`}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setImgFailed(true)}
        className={className}
      />
    );
  }

  return <ArchivalDraftCard card={card} className="w-full h-full" />;
};
