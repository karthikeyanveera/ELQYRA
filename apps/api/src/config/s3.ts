import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const VAULT_DIR = path.resolve(process.cwd(), 'uploads/vault');

export class StorageService {
  constructor() {
    fs.mkdirSync(VAULT_DIR, { recursive: true });
  }

  async saveObject(tenantId: string | null, folder: string, originalName: string, data: Buffer) {
    const safeTenant = (tenantId || 'global').replace(/[^a-zA-Z0-9_-]/g, '');
    const safeFolder = folder.replace(/[^a-zA-Z0-9_-]/g, '');
    const ext = path.extname(originalName).replace(/[^a-zA-Z0-9.]/g, '');
    const key = `${safeTenant}/${safeFolder}/${crypto.randomUUID()}${ext}`;
    const fullPath = path.resolve(VAULT_DIR, key);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    await fs.promises.writeFile(fullPath, data);
    return { key, sizeBytes: data.byteLength };
  }

  async readObject(key: string): Promise<Buffer> {
    const fullPath = path.resolve(VAULT_DIR, key);
    if (!fullPath.startsWith(VAULT_DIR)) {
      throw new Error('Invalid storage path');
    }
    return fs.promises.readFile(fullPath);
  }
}

export const storage = new StorageService();
