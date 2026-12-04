import type { BlueprintEntry } from '../types/blueprint';
import { BLUEPRINT_CHAPTERS, BOOK_PARTS } from './blueprintChapters';
import { BLUEPRINT_PART1_ENTRIES } from './blueprintPart1';
import { BLUEPRINT_PART2_ENTRIES } from './blueprintPart2';

export { BOOK_PARTS, BLUEPRINT_CHAPTERS };

export const BLUEPRINT_ENTRIES: BlueprintEntry[] = [
  ...BLUEPRINT_PART1_ENTRIES,
  ...BLUEPRINT_PART2_ENTRIES,
];
