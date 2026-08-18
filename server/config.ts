import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const rootDir = path.resolve(here, '..');
export const dataDir = path.join(rootDir, '.data');
export const config = {
  port: Number(process.env.PORT ?? 8787),
  baseUrl: process.env.INDEED_BASE_URL ?? 'https://www.indeed.com',
  headless: process.env.HEADLESS === 'true',
  databasePath: path.join(dataDir, 'jobnova.sqlite'),
  sessionPath: path.join(dataDir, 'indeed-session.enc'),
  profilePath: path.join(rootDir, 'profile.json'),
};
