import { describe, expect, it } from 'vitest';
import type { ClassificationResult } from '@/api/recordings';
import {
  partAudioOffsets,
  songElementAnnotations,
  songElementColor
} from './song-elements';

const result = (
  overrides: Partial<ClassificationResult>
): ClassificationResult => ({
  segments: [],
  representantId: null,
  duration: null,
  model: null,
  scan: null,
  elements: null,
  tags: null,
  ...overrides
});

describe('songElementColor', () => {
  it('gives the known elements fixed colours', () => {
    expect(songElementColor('phrase')).toBe('#c0c4c8');
    expect(songElementColor('B')).not.toBe(songElementColor('Bh'));
  });

  it('gives an unknown element a stable colour', () => {
    expect(songElementColor('Q')).toBe(songElementColor('Q'));
  });
});

describe('partAudioOffsets', () => {
  const part = (startDate: string, endDate: string) => ({ startDate, endDate });

  it('places parts back to back in list order, ignoring the wall clock', () => {
    // Listed out of order and overlapping, as many preprod recordings are.
    const parts = [
      part('2026-05-01T10:05:00Z', '2026-05-01T10:05:30Z'),
      part('2026-05-01T10:00:00Z', '2026-05-01T10:00:10Z'),
      part('2026-05-01T10:05:20Z', '2026-05-01T10:05:25Z')
    ];

    expect(partAudioOffsets(parts)).toEqual([0, 30, 40]);
  });

  it('prefers the analysed duration over the wall clock', () => {
    const parts = [
      part('2026-05-01T10:00:00Z', '2026-05-01T10:00:10Z'),
      part('2026-05-01T10:00:10Z', '2026-05-01T10:00:20Z')
    ];

    expect(partAudioOffsets(parts, [9.5, null])).toEqual([0, 9.5]);
  });
});

describe('songElementAnnotations', () => {
  it('shifts element times by the part offset', () => {
    const annotations = songElementAnnotations(
      result({
        elements: [{ name: 'F', start: 0.5, end: 1.5, confidence: 0.9 }]
      }),
      7,
      10
    );

    expect(annotations).toEqual([
      expect.objectContaining({ start: 10.5, end: 11.5, label: 'F' })
    ]);
  });

  it('falls back to per-segment elements and drops empty ones', () => {
    const annotations = songElementAnnotations(
      result({
        segments: [
          {
            interval: [0, 3],
            intervalSource: 'elements',
            ending: null,
            label: 'BC',
            confidence: 0.8,
            fullPredictions: null,
            isRepresentant: true,
            elements: [
              { name: 'X', start: 1, end: 1.4, confidence: 0.7 },
              { name: 'B', start: 2, end: 2, confidence: 0.7 }
            ],
            elementSequence: 'XB',
            labelFromElements: null,
            elementsAgree: null,
            embedding: null,
            mapPosition: null
          }
        ]
      }),
      1,
      0
    );

    expect(annotations.map((annotation) => annotation.label)).toEqual(['X']);
  });

  it('leaves out background frames', () => {
    const annotations = songElementAnnotations(
      result({
        elements: [
          { name: 'bg', start: 0, end: 1, confidence: 0.9 },
          { name: 'phrase', start: 1, end: 2.5, confidence: 0.9 }
        ]
      }),
      1,
      0
    );

    expect(annotations.map((annotation) => annotation.label)).toEqual([
      'phrase'
    ]);
  });
});
