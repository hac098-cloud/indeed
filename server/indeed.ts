import { chromium, type Browser, type BrowserContext, type Locator, type Page } from 'playwright';
import { config } from './config.js';
import { applicationStore } from './db.js';
import { detectManualAction } from './manual-check.js';
import { loadProfile } from './profile.js';
import { SessionVault } from './session-vault.js';
import type { CandidateProfile, JobTarget } from './types.js';

const vault = new SessionVault();

async function firstVisible(...locators: Locator[]) {
  for (const locator of locators) if (await locator.first().isVisible().catch(() => false)) return locator.first();
  return null;
}

export class IndeedWorkflow {
  private browser?: Browser;
  private context?: BrowserContext;
  private page?: Page;

  async open(headless = config.headless) {
    this.browser = await chromium.launch({ headless });
    this.context = await this.browser.newContext({ storageState: await vault.load(), viewport: { width: 1360, height: 900 } });
    this.page = await this.context.newPage();
    return this.page;
  }

  async close(save = true) {
    if (save && this.context) await vault.save(this.context);
    await this.browser?.close();
  }

  async captureLogin() {
    const page = await this.open(false);
    await page.goto(`${config.baseUrl}/account/login`, { waitUntil: 'domcontentloaded' });
    return page;
  }

  async discover(limit = 3) {
    const profile = await loadProfile();
    const page = this.page ?? await this.open();
    const query = profile.preferences.queries[0];
    const location = profile.preferences.remoteOnly ? 'remote' : profile.preferences.locations[0];
    await page.goto(`${config.baseUrl}/jobs?q=${encodeURIComponent(query)}&l=${encodeURIComponent(location)}`, { waitUntil: 'domcontentloaded' });
    const manual = await detectManualAction(page); if (manual) throw new Error(manual);
    const cards = page.locator('[data-jk]');
    const count = Math.min(await cards.count(), limit);
    const jobs: JobTarget[] = [];
    for (let i=0;i<count;i++) {
      const card = cards.nth(i); const key = await card.getAttribute('data-jk'); if (!key) continue;
      const title = (await card.locator('h2, [class*="jobTitle"]').first().innerText().catch(()=>'' )).trim();
      const company = (await card.locator('[data-testid="company-name"], [class*="companyName"]').first().innerText().catch(()=>'' )).trim();
      if (!title || !company) continue;
      jobs.push(applicationStore.upsert({ indeedJobKey:key,title,company,url:`${config.baseUrl}/viewjob?jk=${key}` }));
    }
    await vault.save(this.context!);
    return jobs;
  }

  async apply(job: JobTarget) {
    const profile = await loadProfile(); const page = this.page ?? await this.open();
    if (!job.id) throw new Error('Persist the job before applying.');
    applicationStore.transition(job.id, 'in_progress', 'opening_job');
    try {
      await page.goto(job.url, { waitUntil: 'domcontentloaded' });
      await this.guard(page, job, 'job_page');
      const applyButton = await firstVisible(page.getByRole('button',{name:/apply now|easily apply/i}),page.getByRole('link',{name:/apply now|easily apply/i}),page.locator('#indeedApplyButton'));
      if (!applyButton) throw new Error('No supported Indeed Apply button found; external applications are intentionally skipped.');
      await applyButton.click(); await page.waitForTimeout(1000);
      await this.fillFlow(page, profile, job);
    } catch (error) {
      const current = applicationStore.byKey(job.indeedJobKey);
      if (current?.status !== 'manual_action_required') applicationStore.transition(job.id, 'failed', 'apply', error instanceof Error ? error.message : String(error));
    } finally { await vault.save(this.context!); }
    return applicationStore.byKey(job.indeedJobKey)!;
  }

  private async guard(page: Page, job: JobTarget, step: string) {
    const reason = await detectManualAction(page);
    if (reason) { applicationStore.transition(job.id!, 'manual_action_required', step, reason); await vault.save(this.context!); throw new Error(reason); }
  }

  private async fillFlow(page: Page, profile: CandidateProfile, job: JobTarget) {
    for (let step=0;step<12;step++) {
      await this.guard(page, job, `apply_step_${step + 1}`);
      await this.fillKnownFields(page, profile);
      const submit = await firstVisible(page.getByRole('button',{name:/submit (?:your )?application/i}));
      if (submit) {
        applicationStore.transition(job.id!, 'in_progress', 'ready_to_submit', 'Submit button found.');
        await submit.click(); await page.waitForTimeout(1500); await this.guard(page, job, 'after_submit');
        const confirmation = await page.getByText(/application (?:has been )?submitted|application submitted/i).first().isVisible().catch(()=>false);
        if (!confirmation) throw new Error('Submit was clicked but no confirmation was detected. Review manually before retrying.');
        applicationStore.transition(job.id!, 'submitted', 'complete'); return;
      }
      const next = await firstVisible(page.getByRole('button',{name:/continue|next|review your application/i}));
      if (!next) throw new Error('Unsupported or incomplete application question. Manual review is required.');
      await next.click(); await page.waitForTimeout(700);
    }
    throw new Error('Application exceeded the maximum supported number of steps.');
  }

  private async fillKnownFields(page: Page, p: CandidateProfile) {
    const fields: Array<[RegExp,string]> = [[/first name/i,p.firstName],[/last name/i,p.lastName],[/email/i,p.email],[/phone/i,p.phone],[/city|location/i,p.location],[/years.*experience/i,String(p.yearsExperience)]];
    for (const [label,value] of fields) {
      const input=page.getByLabel(label).first(); if (await input.isVisible().catch(()=>false)) await input.fill(value).catch(()=>undefined);
    }
    const upload=page.locator('input[type=file]').first(); if(await upload.isVisible().catch(()=>false)) await upload.setInputFiles(p.resumePath);
    await this.chooseRadio(page,/authorized.*work/i,p.workAuthorization?'Yes':'No');
    await this.chooseRadio(page,/sponsorship/i,p.sponsorshipRequired?'Yes':'No');
  }

  private async chooseRadio(page: Page, question: RegExp, answer: string) {
    const group=page.getByRole('group',{name:question}).first();
    if(await group.isVisible().catch(()=>false)) await group.getByLabel(answer,{exact:true}).check().catch(()=>undefined);
  }
}
