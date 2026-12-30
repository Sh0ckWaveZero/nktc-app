import { renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mockPasskeySignIn = vi.fn();

vi.mock('@/libs/better-auth/client', () => ({
  authClient: {
    signIn: {
      passkey: (...args: unknown[]) => mockPasskeySignIn(...args),
    },
  },
}));

import { usePasskeyConditionalLogin } from '../usePasskeyConditionalLogin';

const originalPublicKeyCredential = Object.getOwnPropertyDescriptor(window, 'PublicKeyCredential');
const originalIsSecureContext = Object.getOwnPropertyDescriptor(window, 'isSecureContext');

describe('usePasskeyConditionalLogin', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.defineProperty(window, 'isSecureContext', { configurable: true, value: true });
    Object.defineProperty(window, 'PublicKeyCredential', {
      configurable: true,
      value: {
        getClientCapabilities: vi.fn().mockResolvedValue({ conditionalGet: true }),
      },
    });
  });

  afterEach(() => {
    if (originalPublicKeyCredential) {
      Object.defineProperty(window, 'PublicKeyCredential', originalPublicKeyCredential);
    }
    if (originalIsSecureContext) {
      Object.defineProperty(window, 'isSecureContext', originalIsSecureContext);
    }
  });

  it('does not call passkey signIn when disabled', () => {
    const onSuccess = vi.fn().mockResolvedValue(undefined);
    renderHook(() => usePasskeyConditionalLogin({ enabled: false, onSuccess }));

    expect(mockPasskeySignIn).not.toHaveBeenCalled();
  });

  it('calls passkey autoFill when conditionalGet capability is available', async () => {
    const onSuccess = vi.fn().mockResolvedValue(undefined);
    mockPasskeySignIn.mockResolvedValue({ data: { session: {} }, error: null });

    renderHook(() => usePasskeyConditionalLogin({ enabled: true, onSuccess }));

    await waitFor(() => expect(mockPasskeySignIn).toHaveBeenCalledWith({ autoFill: true }));
    await waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(1));
  });

  it('skips passkey autoFill when conditionalGet is unsupported', async () => {
    Object.defineProperty(window, 'PublicKeyCredential', {
      configurable: true,
      value: {
        getClientCapabilities: vi.fn().mockResolvedValue({ conditionalGet: false }),
      },
    });
    const onSuccess = vi.fn().mockResolvedValue(undefined);

    renderHook(() => usePasskeyConditionalLogin({ enabled: true, onSuccess }));

    await Promise.resolve();
    expect(mockPasskeySignIn).not.toHaveBeenCalled();
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it('ignores cancelled conditional passkey errors without calling onSuccess', async () => {
    const onSuccess = vi.fn().mockResolvedValue(undefined);
    mockPasskeySignIn.mockResolvedValue({ data: null, error: { code: 'AUTH_CANCELLED' } });

    renderHook(() => usePasskeyConditionalLogin({ enabled: true, onSuccess }));

    await waitFor(() => expect(mockPasskeySignIn).toHaveBeenCalledWith({ autoFill: true }));
    expect(onSuccess).not.toHaveBeenCalled();
  });
});
