import { use } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import httpClient from '@/@core/utils/http';
import { queryKeys } from '@/libs/react-query/queryKeys';
import { authConfig } from '@/configs/auth';
import siteConfig from '@/configs/siteConfig';
import { AuthContext } from '@/context/AuthContext';
import { BRANDING_PRESETS } from '@/views/apps/settings/branding/branding-backgrounds';
import type { ThaiFontFamily } from '@/@core/theme/tokens';

export interface SystemSettingsData {
  id?: string;
  collegeAcronym: string;
  collegeName: string;
  collegeNameEn: string;
  securityEmail: string;
  branding: BrandingSettings;
}

export interface BrandingBackground {
  id: string;
  name: string;
  type: 'preset' | 'upload';
  src: string | null;
}

export interface BrandingSettings {
  logoLight: string | null;
  logoDark: string | null;
  background: BrandingBackground;
  backgrounds: BrandingBackground[];
  opacity: number;
  position: 'center' | 'top' | 'bottom' | 'left' | 'right';
  fit: 'cover' | 'contain' | 'auto';
  fontFamily: ThaiFontFamily;
}

export const DEFAULT_BRANDING: BrandingSettings = {
  logoLight: null,
  logoDark: null,
  background: { id: 'brand-artwork', name: 'Brand Artwork', type: 'preset', src: null },
  backgrounds: BRANDING_PRESETS,
  opacity: 0.23,
  position: 'center',
  fit: 'cover',
  fontFamily: 'Kanit',
};

const mergeBranding = (saved?: Partial<BrandingSettings> | null): BrandingSettings => {
  const savedBackgrounds = saved?.backgrounds ?? [];
  const uploads = savedBackgrounds.filter((background) => background.type === 'upload');
  const backgrounds = [...BRANDING_PRESETS, ...uploads];
  const savedSelection = saved?.background?.id;
  const background = backgrounds.find((item) => item.id === savedSelection) ?? DEFAULT_BRANDING.background;
  return { ...DEFAULT_BRANDING, ...saved, background, backgrounds };
};

const systemSettingsEndpoint = authConfig.systemSettingsEndpoint || '/api/system-settings';

export function useSystemSettings() {
  const queryClient = useQueryClient();
  const auth = use(AuthContext);

  const fallbackSettings: SystemSettingsData = {
    collegeAcronym: siteConfig.acronym,
    collegeName: siteConfig.name,
    collegeNameEn: siteConfig.nameEn,
    securityEmail: siteConfig.securityEmail,
    branding: DEFAULT_BRANDING,
  };

  const query = useQuery<SystemSettingsData>({
    queryKey: [...queryKeys.systemSettings.config(), auth.user?.id ?? 'guest'],
    enabled: !auth.loading,
    queryFn: async () => {
      const [settingsResult, brandingResult] = await Promise.allSettled([
        auth.user && !auth.user.mustChangePassword ? httpClient.get(systemSettingsEndpoint) : Promise.resolve(null),
        httpClient.get(`${systemSettingsEndpoint}/branding`),
      ]);
      const settingsData = settingsResult.status === 'fulfilled' ? settingsResult.value?.data : undefined;
      const brandingData = brandingResult.status === 'fulfilled' ? brandingResult.value?.data : undefined;
      if (settingsResult.status === 'rejected')
        console.warn('Failed to fetch system settings from DB, using fallback config:', settingsResult.reason);
      if (brandingResult.status === 'rejected')
        console.warn('Failed to fetch public branding settings, using defaults:', brandingResult.reason);
      return {
        ...fallbackSettings,
        ...(settingsData || {}),
        branding: mergeBranding({ ...(settingsData?.branding || {}), ...(brandingData || {}) }),
      };
    },
    placeholderData: fallbackSettings,
    staleTime: 5 * 60 * 1000,
  });

  const updateMutation = useMutation({
    mutationFn: async (data: Partial<SystemSettingsData>) => {
      const response = await httpClient.put(systemSettingsEndpoint, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.systemSettings.all });
    },
  });

  const updateBrandingMutation = useMutation({
    mutationFn: async (data: BrandingSettings) => {
      const response = await httpClient.put(`${systemSettingsEndpoint}/branding`, data);
      return response.data;
    },
    onSuccess: (response) => {
      queryClient.setQueryData(
        [...queryKeys.systemSettings.config(), auth.user?.id ?? 'guest'],
        (current: SystemSettingsData | undefined) => ({
          ...fallbackSettings,
          ...current,
          branding: mergeBranding(response),
        }),
      );
      queryClient.invalidateQueries({ queryKey: queryKeys.systemSettings.all });
    },
  });

  return {
    settings: query.data || fallbackSettings,
    isLoading: query.isLoading,
    isError: query.isError,
    updateSettings: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
    updateBranding: updateBrandingMutation.mutateAsync,
    isUpdatingBranding: updateBrandingMutation.isPending,
  };
}
