import axios from 'axios';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  getRecordingPartAnalysis,
  type ClassificationResult
} from './recordings';

const respond = (status: number, data: unknown) =>
  vi.spyOn(axios, 'get').mockResolvedValue({
    status,
    data,
    statusText: '',
    headers: {},
    config: {}
  });

afterEach(() => {
  vi.restoreAllMocks();
});

describe('getRecordingPartAnalysis', () => {
  it('sends the bearer token to the part analysis endpoint', async () => {
    const get = respond(204, '');

    await getRecordingPartAnalysis('token', 42);

    expect(get).toHaveBeenCalledWith(
      '/recordings/part/42/analysis',
      expect.objectContaining({
        headers: { Authorization: 'Bearer token' }
      })
    );
  });

  it('maps 204 to null - no analysis detail is available', async () => {
    respond(204, '');

    await expect(getRecordingPartAnalysis('token', 1)).resolves.toBeNull();
  });

  it('keeps an analysed part with no segments as a result', async () => {
    const analysed: ClassificationResult = {
      segments: [],
      representantId: null,
      duration: 12.5,
      model: null,
      scan: { windows: 10, classified: 0 },
      elements: null,
      tags: null
    };
    respond(200, analysed);

    await expect(getRecordingPartAnalysis('token', 1)).resolves.toEqual(
      analysed
    );
  });
});
