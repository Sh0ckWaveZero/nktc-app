import { beforeEach, describe, expect, it, vi } from 'vitest';
import httpClient from '@/@core/utils/http';
import { useTeacherStore } from '../index';

vi.mock('@/@core/utils/http');

describe('updateProfile', () => {
  beforeEach(() => vi.clearAllMocks());

  it('should hand the error back so a failed save is not reported as saved', async () => {
    const error = Object.assign(new Error('boom'), { name: 'AxiosError' });
    vi.mocked(httpClient.put).mockRejectedValue(error);

    expect(await useTeacherStore.getState().updateProfile({ id: 't1' })).toBe(error);
  });
});
