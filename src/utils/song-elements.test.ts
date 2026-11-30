import { describe, expect, it } from 'vitest';
import type { ClassificationResult } from '@/api/recordings';
import { songElementAnnotations, songElementColor } from './song-elements';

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
  it('gives the same element the same colour regardless of case', () => {
    expect(songElementColor('B')).toBe(songElementColor(' b '));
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
});
