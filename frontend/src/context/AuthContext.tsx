'use client';

// ** React Imports
import * as React from 'react';
import { createContext, useEffect, useMemo, useState } from 'react';

// ** Config
import { authConfig } from '@/configs/auth';
import { clearClientSession, hasSessionHint } from '@/configs/session';

// ** Types
import { AuthValuesType, RegisterParams, LoginParams, ErrCallbackType, UserDataType } from './types';

import httpClient from '@/@core/utils/http';
import { authClient } from '@/libs/better-auth/client';

// ** Defaults
const defaultProvider: AuthValuesType = {
  user: null,
  loading: true,
  setUser: () => null,
  setLoading: () => Boolean,
  isInitialized: false,
  login: () => Promise.resolve(),
  logout: () => Promise.resolve(),
  setIsInitialized: () => Boolean,
  register: () => Promise.resolve(),
};

const AuthContext = createContext(defaultProvider);

type Props = {
  children: React.ReactNode;
};

const AuthProvider = ({ children }: Props) => {
  // ** States
  const [user, setUser] = useState<UserDataType | null>(defaultProvider.user as UserDataType);
  const [loading, setLoading] = useState<boolean>(defaultProvider.loading);
  const [isInitialized, setIsInitialized] = useState<boolean>(defaultProvider.isInitialized);

  useEffect(() => {
    const initAuth = async (): Promise<void> => {
      setIsInitialized(true);

      if (!hasSessionHint()) {
        clearClientSession();
        setLoading(false);
        return;
      }

      try {
        const response = await httpClient.get(authConfig.meEndpoint as string);
        const currentUser: UserDataType = response.data?.data || response.data;
        window.localStorage.setItem('userData', JSON.stringify(currentUser));
        setUser(currentUser);
      } catch {
        clearClientSession();
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  const values = useMemo<AuthValuesType>(() => {
    const login = async (params: LoginParams, errorCallback?: ErrCallbackType) => {
      try {
        const { data } = await httpClient.post<UserDataType>(authConfig.loginEndpoint as string, params);
        window.localStorage.setItem('userData', JSON.stringify(data));
        setUser(data);
        return data;
      } catch (err: any) {
        if (errorCallback) errorCallback(err);
        throw err;
      }
    };

    const logout = async () => {
      await Promise.allSettled([
        authConfig.logoutEndpoint ? httpClient.post(authConfig.logoutEndpoint) : Promise.resolve(),
        authClient.signOut(),
      ]);
      clearClientSession();
      // A full page load also drops cached data, so the next user of a shared computer cannot see it.
      window.location.href = '/login';
    };

    const register = (params: RegisterParams, errorCallback?: ErrCallbackType) => {
      httpClient
        .post(authConfig.registerEndpoint as string, params)
        .then((res) => {
          if (res.data.error) {
            if (errorCallback) errorCallback(res.data.error);
          } else {
            login({ username: params.username, password: params.password });
          }
        })
        .catch((err: { [key: string]: string }) => (errorCallback ? errorCallback(err) : null));
    };

    return { user, loading, setUser, setLoading, isInitialized, setIsInitialized, login, logout, register };
  }, [user, loading, isInitialized]);

  return <AuthContext.Provider value={values}>{children}</AuthContext.Provider>;
};

export { AuthContext, AuthProvider };
