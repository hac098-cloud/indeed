import fs from 'node:fs';
import Database from 'better-sqlite3';
import { config, dataDir } from './config.js';
import type { ApplicationStatus, JobTarget } from './types.js';

fs.mkdirSync(dataDir, { recursive: true });
const db = new Database(config.databasePath);
db.pragma('journal_mode = WAL');
db.exec(`
  CREATE TABLE IF NOT EXISTS applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    indeed_job_key TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    company TEXT NOT NULL,
    url TEXT NOT NULL,
    status TEXT NOT NULL CHECK(status IN ('pending','in_progress','submitted','failed','manual_action_required')),
    current_step TEXT,
    last_error TEXT,
    attempts INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS application_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    application_id INTEGER NOT NULL REFERENCES applications(id),
    from_status TEXT,
    to_status TEXT NOT NULL,
    message TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);

const map = (row: any): JobTarget => ({
  id: row.id, indeedJobKey: row.indeed_job_key, title: row.title, company: row.company,
  url: row.url, status: row.status, currentStep: row.current_step, lastError: row.last_error, attempts: row.attempts,
});

export const applicationStore = {
  upsert(job: Omit<JobTarget, 'status'> & { status?: ApplicationStatus }) {
    db.prepare(`INSERT INTO applications (indeed_job_key,title,company,url,status)
      VALUES (@indeedJobKey,@title,@company,@url,@status)
      ON CONFLICT(indeed_job_key) DO UPDATE SET title=excluded.title, company=excluded.company, url=excluded.url, updated_at=CURRENT_TIMESTAMP`)
      .run({ ...job, status: job.status ?? 'pending' });
    return this.byKey(job.indeedJobKey)!;
  },
  byKey(key: string): JobTarget | undefined {
    const row = db.prepare('SELECT * FROM applications WHERE indeed_job_key=?').get(key);
    return row ? map(row) : undefined;
  },
  list(): JobTarget[] { return db.prepare('SELECT * FROM applications ORDER BY updated_at DESC').all().map(map); },
  resumable(): JobTarget[] { return db.prepare("SELECT * FROM applications WHERE status IN ('pending','in_progress','manual_action_required') ORDER BY updated_at").all().map(map); },
  transition(id: number, to: ApplicationStatus, step?: string, message?: string) {
    const transaction = db.transaction(() => {
      const old = db.prepare('SELECT status FROM applications WHERE id=?').get(id) as {status:string}|undefined;
      if (!old) throw new Error(`Application ${id} does not exist`);
      db.prepare(`UPDATE applications SET status=?, current_step=?, last_error=?, attempts=attempts+CASE WHEN ?='in_progress' THEN 1 ELSE 0 END, updated_at=CURRENT_TIMESTAMP WHERE id=?`)
        .run(to, step ?? null, to === 'failed' || to === 'manual_action_required' ? message ?? null : null, to, id);
      db.prepare('INSERT INTO application_events (application_id,from_status,to_status,message) VALUES (?,?,?,?)').run(id, old.status, to, message ?? null);
    });
    transaction();
  },
};
