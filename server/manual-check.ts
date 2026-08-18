import type { Page } from 'playwright';

const urlSignals = /captcha|challenge|verification|two-factor|account\/verify/i;
const textSignals = /verify (?:your|it'?s you)|security check|enter (?:the )?(?:code|verification)|captcha|unusual activity|confirm your identity/i;

export async function detectManualAction(page: Page): Promise<string | null> {
  if (urlSignals.test(page.url())) return `Verification page detected: ${page.url()}`;
  const body = (await page.locator('body').innerText({ timeout: 3000 }).catch(() => '')).slice(0, 20_000);
  const match = body.match(textSignals);
  if (match) return `Manual verification required (${match[0]}).`;
  const captcha = await page.locator('iframe[src*="captcha" i], [data-testid*="captcha" i], #captcha').count();
  return captcha ? 'CAPTCHA detected. Complete it manually; automation has paused.' : null;
}
