import { beforeEach, describe, expect, it, mock } from 'bun:test';

process.env.JWT_SECRET = 'test-jwt-secret-minimum-32-chars!!';

const mockUserFindUnique = mock();
const mockSettingFindFirst = mock();
const mockSettingCreate = mock();
const mockSettingUpdate = mock();

mock.module('@/libs/prisma', () => ({
  prisma: {
    rolePermisssion: { findUnique: async () => null },
    user: { findUnique: mockUserFindUnique },
    systemSetting: { findFirst: mockSettingFindFirst, create: mockSettingCreate, update: mockSettingUpdate },
  },
}));

mock.module('@/infrastructure/logging', () => ({
  logger: { info: mock(), warn: mock(), error: mock(), debug: mock() },
  createLogger: () => ({ info: mock(), warn: mock(), error: mock(), debug: mock() }),
}));

const { Elysia } = await import('elysia');
const { jwt } = await import('@elysiajs/jwt');
const { authGuard } = await import('@/middleware/auth');
const { systemSettings } = await import('@/modules/system-settings');
const { SystemSettingsService } = await import('@/modules/system-settings/service');
const { errorHandler } = await import('@/plugins/error-handler');

const { accessPolicy } = await import('@/middleware/access-policy');
const app = new Elysia().use(errorHandler).use(systemSettings);
const guardedApp = new Elysia().use(errorHandler).use(authGuard).use(accessPolicy).use(systemSettings);
const protectedModule = new Elysia({ prefix: '/protected' })
  .use(authGuard)
  .get('/', () => ({ success: true }));
const assembledApp = new Elysia()
  .use(errorHandler)
  .group('/api', (api) => api
    .get('/health', () => ({ status: 'ok' }))
    .get('/auth/login', () => ({ success: true }))
    .use(systemSettings)
    .use(protectedModule));
const testSetting = { id: 'setting-1', branding: null };

async function signToken(roles: string): Promise<string> {
  const response = await new Elysia()
    .use(jwt({ name: 'jwt', secret: process.env.JWT_SECRET! }))
    .get('/sign', ({ jwt: signer }) => signer.sign({ sub: `user-${roles}`, username: roles, roles }))
    .handle(new Request('http://localhost/sign'));
  return response.text();
}

function withToken(token: string, init?: RequestInit): RequestInit {
  return { ...init, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, ...init?.headers } };
}

describe('system settings branding routes', () => {
  beforeEach(() => {
    mockUserFindUnique.mockReset();
    mockSettingFindFirst.mockReset();
    mockSettingCreate.mockReset();
    mockSettingUpdate.mockReset();
    mockSettingFindFirst.mockResolvedValue(testSetting);
  });

  it('returns public branding without a token', async () => {
    const response = await app.handle(new Request('http://localhost/system-settings/branding'));
    expect(response.status).toBe(200);
    const body = await response.json() as { data: { fontFamily: string; background: { id: string }; backgrounds: unknown[] } };
    expect(body.data.fontFamily).toBe('Kanit');
    expect(body.data.background.id).toBe('brand-artwork');
    expect(body.data.backgrounds).toHaveLength(23);
  });

  it('restores every preset when older branding has a saved upload gallery', async () => {
    mockSettingFindFirst.mockResolvedValue({
      ...testSetting,
      branding: {
        background: { id: 'legacy-upload' },
        backgrounds: [{ id: 'legacy-upload', name: 'ภาพเดิม', type: 'upload', src: 'data:image/png;base64,iVBORw0KGgo=' }],
      },
    });
    const branding = await SystemSettingsService.getBranding();
    expect(branding.background.id).toBe('legacy-upload');
    expect(branding.backgrounds).toHaveLength(24);
    expect(branding.backgrounds.find((item) => item.id === 'it')).toEqual({
      id: 'it', name: 'เทคโนโลยีสารสนเทศ', type: 'preset', src: '/images/pages/departments/it.png',
    });
  });

  it('keeps public branding accessible through the assembled API group', async () => {
    const response = await assembledApp.handle(new Request('http://localhost/api/system-settings/branding'));
    expect(response.status).toBe(200);
  });

  it('keeps public auth routes accessible when settings are mounted before protected modules', async () => {
    const response = await assembledApp.handle(new Request('http://localhost/api/auth/login'));
    expect(response.status).toBe(200);
  });

  it('keeps full system settings private through the assembled API group', async () => {
    const response = await assembledApp.handle(new Request('http://localhost/api/system-settings/'));
    expect(response.status).toBe(401);
    expect(mockSettingFindFirst).not.toHaveBeenCalled();
  });

  it('keeps branding publishing protected through the assembled API group', async () => {
    const response = await assembledApp.handle(new Request('http://localhost/api/system-settings/branding', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fontFamily: 'Prompt' }),
    }));
    expect(response.status).toBe(401);
    expect(mockSettingUpdate).not.toHaveBeenCalled();
  });

  it('only lets Admin publish settings', async () => {
    const token = await signToken('Teacher');
    mockUserFindUnique.mockResolvedValue({ id: 'user-Teacher', username: 'Teacher', role: 'Teacher', status: 'active' });
    const response = await guardedApp.handle(new Request('http://localhost/system-settings/branding', withToken(token, {
      method: 'PUT', body: JSON.stringify({}),
    })));
    expect(response.status).toBe(403);
    expect(mockSettingUpdate).not.toHaveBeenCalled();
  });

  it('accepts valid branding only from Admin', async () => {
    const token = await signToken('Admin');
    mockUserFindUnique.mockResolvedValue({ id: 'user-Admin', username: 'Admin', role: 'Admin', status: 'active' });
    mockSettingUpdate.mockResolvedValue({ branding: { fontFamily: 'Prompt' } });
    const body = {
      logoLight: null, logoDark: null,
      background: { id: 'brand-artwork', name: 'Brand Artwork', type: 'preset', src: null },
      backgrounds: [
        { id: 'minimal', name: 'Minimal', type: 'preset', src: null },
        { id: 'brand-artwork', name: 'Brand Artwork', type: 'preset', src: null },
        { id: 'learning', name: 'Learning', type: 'preset', src: '/images/pages/login-learning-concept.png' },
      ],
      opacity: 0.23, position: 'center', fit: 'cover', fontFamily: 'Prompt',
    };
    const response = await app.handle(new Request('http://localhost/system-settings/branding', withToken(token, {
      method: 'PUT', body: JSON.stringify(body),
    })));
    expect(response.status).toBe(200);
    expect(mockSettingUpdate).toHaveBeenCalled();
  });

  it('canonicalizes a selected background to the matching gallery item', async () => {
    const token = await signToken('Admin');
    mockUserFindUnique.mockResolvedValue({ id: 'user-Admin', username: 'Admin', role: 'Admin', status: 'active' });
    const galleryBackground = { id: 'brand-artwork', name: 'Brand Artwork', type: 'preset', src: null };
    mockSettingUpdate.mockImplementation(({ data }) => Promise.resolve({ branding: data.branding }));
    const response = await app.handle(new Request('http://localhost/system-settings/branding', withToken(token, {
      method: 'PUT',
      body: JSON.stringify({
        logoLight: null, logoDark: null,
        background: { ...galleryBackground, src: 'https://attacker.example/forged.png', name: 'Forged' },
        backgrounds: [galleryBackground], opacity: 0.23, position: 'center', fit: 'cover', fontFamily: 'Kanit',
      }),
    })));
    expect(response.status).toBe(200);
    const body = await response.json() as { data: { background: typeof galleryBackground } };
    expect(body.data.background).toEqual(galleryBackground);
    expect(mockSettingUpdate.mock.calls[0][0].data.branding.background).toEqual(galleryBackground);
  });

  it.each(['toolpath', 'gear-mesh', 'dot-wave', 'soft-light', 'circuit', 'floor-grid', 'contour'])('accepts the animated preset %s', async (id) => {
    const token = await signToken('Admin');
    mockUserFindUnique.mockResolvedValue({ id: 'user-Admin', username: 'Admin', role: 'Admin', status: 'active' });
    mockSettingUpdate.mockImplementation(({ data }) => Promise.resolve({ branding: data.branding }));
    const background = { id, name: id, type: 'preset', src: null };
    const response = await app.handle(new Request('http://localhost/system-settings/branding', withToken(token, {
      method: 'PUT',
      body: JSON.stringify({ background, backgrounds: [background], opacity: 0.23, position: 'center', fit: 'cover', fontFamily: 'Kanit' }),
    })));
    expect(response.status).toBe(200);
    expect(mockSettingUpdate.mock.calls.at(-1)?.[0].data.branding.background.id).toBe(id);
  });

  it('rejects department presets with a forged source path', async () => {
    const token = await signToken('Admin');
    mockUserFindUnique.mockResolvedValue({ id: 'user-Admin', username: 'Admin', role: 'Admin', status: 'active' });
    const response = await app.handle(new Request('http://localhost/system-settings/branding', withToken(token, {
      method: 'PUT',
      body: JSON.stringify({
        background: { id: 'it', name: 'เทคโนโลยีสารสนเทศ', type: 'preset', src: 'https://attacker.example/fake.png' },
        backgrounds: [{ id: 'it', name: 'เทคโนโลยีสารสนเทศ', type: 'preset', src: 'https://attacker.example/fake.png' }],
        opacity: 0.23, position: 'center', fit: 'cover', fontFamily: 'Kanit',
      }),
    })));
    expect(response.status).toBe(400);
    expect(mockSettingUpdate).not.toHaveBeenCalled();
  });

  it('limits user uploads independently of the built-in presets', async () => {
    const token = await signToken('Admin');
    mockUserFindUnique.mockResolvedValue({ id: 'user-Admin', username: 'Admin', role: 'Admin', status: 'active' });
    const backgrounds = Array.from({ length: 9 }, (_, index) => ({
      id: `upload-${index}`, name: `Upload ${index}`, type: 'upload', src: 'data:image/png;base64,iVBORw0KGgo=',
    }));
    const response = await app.handle(new Request('http://localhost/system-settings/branding', withToken(token, {
      method: 'PUT',
      body: JSON.stringify({
        background: backgrounds[0], backgrounds, opacity: 0.23, position: 'center', fit: 'cover', fontFamily: 'Kanit',
      }),
    })));
    expect(response.status).toBe(400);
    expect(mockSettingUpdate).not.toHaveBeenCalled();
  });

  it('accepts correctly typed PNG, JPEG, and WebP uploads', async () => {
    const token = await signToken('Admin');
    mockUserFindUnique.mockResolvedValue({ id: 'user-Admin', username: 'Admin', role: 'Admin', status: 'active' });
    mockSettingUpdate.mockImplementation(({ data }) => Promise.resolve({ branding: data.branding }));
    const uploads = [
      'data:image/png;base64,iVBORw0KGgo=',
      'data:image/jpeg;base64,/9j/AA==',
      'data:image/webp;base64,UklGRi4uLi5XRUJQ',
    ];
    const backgrounds = uploads.map((src, index) => ({ id: `upload-${index}`, name: `Upload ${index}`, type: 'upload', src }));
    const response = await app.handle(new Request('http://localhost/system-settings/branding', withToken(token, {
      method: 'PUT',
      body: JSON.stringify({
        logoLight: uploads[0], logoDark: uploads[1], background: backgrounds[2], backgrounds,
        opacity: 0.23, position: 'center', fit: 'cover', fontFamily: 'Kanit',
      }),
    })));
    expect(response.status).toBe(200);
    expect(mockSettingUpdate).toHaveBeenCalledTimes(1);
  });

  it('accepts reset branding defaults and every supported Thai font', async () => {
    const token = await signToken('Admin');
    mockUserFindUnique.mockResolvedValue({ id: 'user-Admin', username: 'Admin', role: 'Admin', status: 'active' });
    mockSettingUpdate.mockImplementation(({ data }) => Promise.resolve({ branding: data.branding }));
    const defaults = {
      logoLight: null, logoDark: null,
      background: { id: 'brand-artwork', name: 'Brand Artwork', type: 'preset', src: null },
      backgrounds: [
        { id: 'minimal', name: 'Minimal', type: 'preset', src: null },
        { id: 'brand-artwork', name: 'Brand Artwork', type: 'preset', src: null },
        { id: 'learning', name: 'Learning', type: 'preset', src: '/images/pages/login-learning-concept.png' },
      ],
      opacity: 0.23, position: 'center', fit: 'cover',
    };
    for (const fontFamily of ['Kanit', 'Sarabun', 'Prompt', 'Noto Sans Thai', 'IBM Plex Sans Thai', 'Anuphan', 'OpenEkkamai']) {
      const response = await app.handle(new Request('http://localhost/system-settings/branding', withToken(token, {
        method: 'PUT', body: JSON.stringify({ ...defaults, fontFamily }),
      })));
      expect(response.status).toBe(200);
      expect(mockSettingUpdate.mock.calls.at(-1)?.[0].data.branding.fontFamily).toBe(fontFamily);
    }
    expect(mockSettingUpdate).toHaveBeenCalledTimes(7);
  });

  it('rejects uploads whose contents do not match the declared image type', async () => {
    const token = await signToken('Admin');
    mockUserFindUnique.mockResolvedValue({ id: 'user-Admin', username: 'Admin', role: 'Admin', status: 'active' });
    const response = await app.handle(new Request('http://localhost/system-settings/branding', withToken(token, {
      method: 'PUT', body: JSON.stringify({ logoLight: 'data:image/png;base64,Zm9v' }),
    })));
    expect(response.status).toBe(400);
    expect(mockSettingUpdate).not.toHaveBeenCalled();
  });
});
