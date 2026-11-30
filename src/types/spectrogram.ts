import type { Numeric } from '@/types/basic';

export interface SpectrogramRange<Payload = unknown, Id extends Numeric = Numeric> {
  id: Id;
  start: number;
  end: number;
  color?: string;
  colors?: string[];
  payload?: Payload;
}

export type SpectrogramRangeInputSource = 'primary' | 'secondary' | 'touch';

export interface SpectrogramRangeCreated<Payload = unknown> {
  range: SpectrogramRange<Payload>;
  inputSource: SpectrogramRangeInputSource;
  anchor: {
    x: number;
    y: number;
  };
}

/**
 * A labelled stretch drawn in a band above the spectrogram, e.g. a song
 * element the model recognised. Times are in seconds on the same timeline as
 * `SpectrogramRange`.
 */
export interface SpectrogramAnnotation {
  id: Numeric;
  start: number;
  end: number;
  label: string;
  color: string;
  /** Shown on hover; defaults to the label. */
  title?: string;
}
