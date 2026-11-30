import type { ClassificationResult } from '@/api/recordings';
import type { SpectrogramAnnotation } from '@/types/spectrogram';

// Muted enough that the dark element label stays legible on every swatch.
const ELEMENT_PALETTE = [
  '#c0c4c8',
  '#de5a48',
  '#e8c547',
  '#7fb3d5',
  '#9bc47a',
  '#c39bd3',
  '#f0a868',
  '#76c7b7',
  '#e59ab6',
  '#b9a37e'
];

/** A stable colour per element name, so "B" looks the same on every recording. */
export const songElementColor = (name: string): string => {
  let hash = 0;
  for (const char of name.trim().toUpperCase()) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }
  return ELEMENT_PALETTE[hash % ELEMENT_PALETTE.length]!;
};

/**
 * The song elements of one part as spectrogram annotations. Element times are
 * relative to the part, so `offset` (seconds) places them on the recording's
 * timeline. Falls back to the per-segment elements when the result carries no
 * top-level list.
 */
export const songElementAnnotations = (
  result: ClassificationResult,
  partId: number,
  offset: number
): SpectrogramAnnotation[] => {
  const elements =
    result.elements ??
    result.segments.flatMap((segment) => segment.elements ?? []);

  return elements
    .filter((element) => element.end > element.start)
    .map((element, index) => ({
      id: partId * 10000 + index,
      start: offset + element.start,
      end: offset + element.end,
      label: element.name,
      color: songElementColor(element.name),
      title: `${element.name} · ${Math.round(element.confidence * 100)} %`
    }));
};
