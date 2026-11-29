import { demoAssetUrl, publicApiUrl } from './demo-assets';

describe('publicApiUrl', () => {
  it('falls back to localhost on the port of the API', () => {
    expect(publicApiUrl({}, 3001)).toBe('http://localhost:3001');
    expect(publicApiUrl({ PORT: '3003' }, 3001)).toBe('http://localhost:3003');
    expect(publicApiUrl({ PUBLIC_API_URL: '  ', PORT: '' }, 3001)).toBe(
      'http://localhost:3001',
    );
  });

  it.each([
    ['https://api.exemplo.com', 'https://api.exemplo.com'],
    ['https://api.exemplo.com/', 'https://api.exemplo.com'],
    ['https://exemplo.com/loja/api//', 'https://exemplo.com/loja/api'],
    ['http://127.0.0.1:4000', 'http://127.0.0.1:4000'],
  ])('uses PUBLIC_API_URL %s, whatever PORT says', (value, expected) => {
    expect(publicApiUrl({ PUBLIC_API_URL: value, PORT: '1' }, 3001)).toBe(
      expected,
    );
  });

  it.each([
    'api.exemplo.com',
    '/api',
    'ftp://exemplo.com',
    'https://user:segredo@exemplo.com',
    'https://exemplo.com/?a=1',
    'https://exemplo.com/#a',
  ])('refuses %s without printing it', (value) => {
    expect(() => publicApiUrl({ PUBLIC_API_URL: value }, 3001)).toThrow(
      /^PUBLIC_API_URL must be an http or https URL/,
    );
  });

  it('builds the address of a file', () => {
    expect(demoAssetUrl('https://exemplo.com/api', 'lojas/cjr.png')).toBe(
      'https://exemplo.com/api/demo-assets/lojas/cjr.png',
    );
  });
});
