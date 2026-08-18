import { describe, expect, it } from 'vitest';
import { detectManualAction } from './manual-check.js';

function page(url: string, body: string, captchas = 0) {
  return {
    url: () => url,
    locator: (selector: string) => selector === 'body'
      ? { innerText: async () => body }
      : { count: async () => captchas },
  } as any;
}

describe('manual action detector', () => {
  it('detects verification URLs', async () => expect(await detectManualAction(page('https://indeed.com/account/verify',''))).toMatch(/Verification page/));
  it('detects CAPTCHA content', async () => expect(await detectManualAction(page('https://indeed.com/apply','Security check: CAPTCHA'))).toMatch(/Manual verification/));
  it('allows ordinary pages', async () => expect(await detectManualAction(page('https://indeed.com/jobs','Software engineer jobs'))).toBeNull());
});
