import { promises as fs } from 'node:fs';
import path from 'node:path';

const DATA_DIR = path.join(process.cwd(), '.data');
const DATA_FILE = path.join(DATA_DIR, 'engine-records.json');

async function ensureStore() {
  await fs.mkdir(DATA_DIR, { recursive: true });

  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.writeFile(DATA_FILE, '[]', 'utf8');
  }
}

async function readStore() {
  await ensureStore();
  const raw = await fs.readFile(DATA_FILE, 'utf8');
  return JSON.parse(raw);
}

async function writeStore(records) {
  await ensureStore();
  await fs.writeFile(DATA_FILE, JSON.stringify(records, null, 2), 'utf8');
}

export function createFileAdapter() {
  return {
    mode: 'file',
    async save(record) {
      const records = await readStore();
      records.unshift(record);
      await writeStore(records);
      return record;
    },
    async list(filters = {}) {
      const records = await readStore();
      return records.filter(record => {
        if (filters.projectKey && record.projectKey !== filters.projectKey) {
          return false;
        }
        if (filters.stage && record.stage !== filters.stage) {
          return false;
        }
        if (filters.artifactType && record.artifactType !== filters.artifactType) {
          return false;
        }
        return true;
      });
    }
  };
}
