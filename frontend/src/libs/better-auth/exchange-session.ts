import httpClient from '@/@core/utils/http';
import { authConfig } from '@/configs/auth';
import type { UserDataType } from '@/context/types';

/** แลก Better Auth cookie session เป็น session ของระบบเดิม โดย Next proxy เก็บ JWT ไว้ใน HttpOnly cookie */
export const exchangeBetterAuthSession = async (): Promise<UserDataType> => {
  const { data } = await httpClient.post<UserDataType>(authConfig.tokenExchangeEndpoint as string);

  window.localStorage.setItem('userData', JSON.stringify(data));
  return data;
};
