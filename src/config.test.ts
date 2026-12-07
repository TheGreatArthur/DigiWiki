import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(__dirname, '..');

describe('deployment config', () => {
  it('B8: images are cached as immutable', () => {
    const cfg = JSON.parse(readFileSync(join(root, 'vercel.json'), 'utf8'));
    const img = cfg.headers.find((h: { source: string }) => h.source === '/img/(.*)');
    expect(img.headers[0].value).toBe('public, max-age=31536000, immutable');
  });

  it('B17: no third-party font requests', () => {
    expect(readFileSync(join(root, 'index.html'), 'utf8')).not.toMatch(/fonts\.(googleapis|gstatic)/);
  });
});
