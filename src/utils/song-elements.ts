import type { ClassificationResult } from '@/api/recordings';
import type { SpectrogramAnnotation } from '@/types/spectrogram';

// Fixed colours for the tags the model emits (`model.tags`), so an element
// looks the same on every recording. The phrase is the introductory trill.
const ELEMENT_COLORS: Record<string, string> = {
  phrase: '#c0c4c8',
  X: '#de5a48',
  B: '#e8c547',
  C: '#7cc4b4',
  E: '#7fb3d5',
  L: '#9bc47a',
  H: '#c39bd3',
  Bh: '#f0a868',
  Bl: '#d9b98a'
};

// For names the model may add later. Muted enough for the dark label.
const FALLBACK_PALETTE = [
  '#e59ab6',
  '#b9a37e',
  '#a3b8cc',
  '#c9c27a',
  '#9fd0c7',
  '#d4a5a5'
];

// Not an element: frames the model tagged as no song at all.
const NON_ELEMENT_TAGS = new Set(['bg']);

export const songElementColor = (name: string): string => {
  const known = ELEMENT_COLORS[name.trim()];
  if (known) return known;
  let hash = 0;
  for (const char of name.trim()) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }
  return FALLBACK_PALETTE[hash % FALLBACK_PALETTE.length]!;
};

interface TimedPart {
  startDate: string | null;
  endDate: string | null;
}

/**
 * Where each part starts on the spectrogram's timeline, in seconds.
 *
 * The player plays the parts back to back in the order given, so a part
 * starts where the audio of the ones before it ends - not at its wall-clock
 * distance from the first part. Parts are often listed out of chronological
 * order and can be minutes apart or overlap, so the wall clock would put
 * their elements on the wrong audio.
 *
 * `durations` are the exact lengths where known (the analysis reports the
 * seconds it analysed); otherwise a part lasts from startDate to endDate.
 */
export const partAudioOffsets = (
  parts: TimedPart[],
  durations: (number | null | undefined)[] = []
): number[] => {
  let cursor = 0;
  return parts.map((part, index) => {
    const offset = cursor;
    const known = durations[index];
    if (known != null && Number.isFinite(known) && known > 0) {
      cursor += known;
    } else if (part.startDate && part.endDate) {
      const seconds =
        (Date.parse(part.endDate) - Date.parse(part.startDate)) / 1000;
      if (Number.isFinite(seconds) && seconds > 0) cursor += seconds;
    }
    return offset;
  });
};

/**
 * The song elements of one part as spectrogram annotations. Element times are
 * seconds into the part's audio, so `offset` (from `partAudioOffsets`) places
 * them on the recording's timeline. Falls back to the per-segment elements
 * when the result carries no top-level list.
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
    .filter(
      (element) =>
        element.end > element.start && !NON_ELEMENT_TAGS.has(element.name)
    )
    .map((element, index) => ({
      id: partId * 10000 + index,
      start: offset + element.start,
      end: offset + element.end,
      label: element.name,
      color: songElementColor(element.name),
      title: `${element.name} · ${Math.round(element.confidence * 100)} %`
    }));
};
