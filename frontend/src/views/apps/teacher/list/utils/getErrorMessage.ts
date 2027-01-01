export const getErrorMessage = (error: unknown, fallback: string): string => {
  const { response, message } = (error ?? {}) as { response?: { data?: { message?: unknown } }; message?: unknown };
  if (typeof response?.data?.message === 'string') return response.data.message;

  return typeof message === 'string' ? message : fallback;
};
