import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import type { BrowserContext } from 'playwright';
import { config, dataDir } from './config.js';

type Envelope = { version: 1; iv: string; authTag: string; ciphertext: string };

export class SessionVault {
  private key(): Buffer {
    const encoded = process.env.SESSION_ENCRYPTION_KEY;
    if (!encoded) throw new Error('SESSION_ENCRYPTION_KEY is required. See .env.example.');
    const key = Buffer.from(encoded, 'base64');
    if (key.length !== 32) throw new Error('SESSION_ENCRYPTION_KEY must be a base64-encoded 32-byte key.');
    return key;
  }

  async save(context: BrowserContext) {
    const state = JSON.stringify(await context.storageState());
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', this.key(), iv);
    const ciphertext = Buffer.concat([cipher.update(state, 'utf8'), cipher.final()]);
    const envelope: Envelope = { version: 1, iv: iv.toString('base64'), authTag: cipher.getAuthTag().toString('base64'), ciphertext: ciphertext.toString('base64') };
    await fs.mkdir(dataDir, { recursive: true });
    await fs.writeFile(config.sessionPath, JSON.stringify(envelope), { mode: 0o600 });
  }

  async load() {
    try {
      const envelope = JSON.parse(await fs.readFile(config.sessionPath, 'utf8')) as Envelope;
      const decipher = crypto.createDecipheriv('aes-256-gcm', this.key(), Buffer.from(envelope.iv, 'base64'));
      decipher.setAuthTag(Buffer.from(envelope.authTag, 'base64'));
      const clear = Buffer.concat([decipher.update(Buffer.from(envelope.ciphertext, 'base64')), decipher.final()]);
      return JSON.parse(clear.toString('utf8'));
    } catch (error: any) {
      if (error?.code === 'ENOENT') return undefined;
      throw new Error(`Unable to restore encrypted session: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}
