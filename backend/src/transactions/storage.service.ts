import { Injectable } from '@nestjs/common';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { TransactionRecord } from './transactions.types';

export interface StoredDatabase {
  lastLoadedAt: string | null;
  transactions: TransactionRecord[];
}

@Injectable()
export class StorageService {
  private readonly storageDir = path.resolve(process.cwd(), 'storage');
  private readonly dbFile = path.join(this.storageDir, 'db.json');

  read(): StoredDatabase {
    if (!fs.existsSync(this.dbFile)) {
      return { lastLoadedAt: null, transactions: [] };
    }
    const raw = fs.readFileSync(this.dbFile, 'utf8');
    return JSON.parse(raw) as StoredDatabase;
  }

  write(data: StoredDatabase): void {
    fs.mkdirSync(this.storageDir, { recursive: true });
    const tmpFile = `${this.dbFile}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf8');
    fs.renameSync(tmpFile, this.dbFile);
  }
}
