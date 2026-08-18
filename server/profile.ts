import fs from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';
import { config } from './config.js';

const profileSchema = z.object({
  firstName: z.string().min(1), lastName: z.string().min(1), email: z.string().email(), phone: z.string().min(7),
  location: z.string().min(2), resumePath: z.string().min(1), workAuthorization: z.boolean(), sponsorshipRequired: z.boolean(),
  yearsExperience: z.number().nonnegative(), preferences: z.object({ queries: z.array(z.string()).min(1), locations: z.array(z.string()).min(1), remoteOnly: z.boolean(), salaryMinimum: z.number().optional() }),
});

export async function loadProfile() {
  const profile = profileSchema.parse(JSON.parse(await fs.readFile(config.profilePath, 'utf8')));
  const resumePath = path.resolve(path.dirname(config.profilePath), profile.resumePath);
  await fs.access(resumePath);
  return { ...profile, resumePath };
}
