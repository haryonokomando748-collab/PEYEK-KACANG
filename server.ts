import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { Request, Response } from 'express';

interface StoredStore {
  id: string;
  isOpen: boolean;
  updatedAt: string;
  profile: Record<string, unknown>;
  links: unknown[];
  images: unknown[];
  paymentMethods: unknown[];
}

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const DATA_DIR = path.resolve(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'stores.json');
const STORE_ID_PATTERN = /^[a-zA-Z0-9_-]{3,40}$/;

function readStoresFile(): Record<string, StoredStore> {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      return {};
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Record<string, StoredStore>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeStoresFile(stores: Record<string, StoredStore>): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DATA_FILE, JSON.stringify(stores, null, 2), 'utf8');
}

function generateStoreId(): string {
  return `peyek-${crypto.randomBytes(3).toString('hex')}`;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '18mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.get('/api/store/:id', (req: Request, res: Response) => {
    const rawId = req.params.id;
    const id = Array.isArray(rawId) ? rawId[0] : rawId;
    if (!id || !STORE_ID_PATTERN.test(id)) {
      res.status(400).json({ error: 'ID toko tidak valid.' });
      return;
    }

    const stores = readStoresFile();
    const store = stores[id];
    if (!store) {
      res.status(404).json({ error: 'Toko tidak ditemukan.' });
      return;
    }

    res.json({ store });
  });

  app.post('/api/store', (req: Request, res: Response) => {
    const body = req.body as Partial<StoredStore> | undefined;
    if (
      !body ||
      typeof body.profile !== 'object' ||
      body.profile === null ||
      !Array.isArray(body.links) ||
      !Array.isArray(body.images) ||
      !Array.isArray(body.paymentMethods)
    ) {
      res.status(400).json({ error: 'Data toko tidak lengkap.' });
      return;
    }

    const requestedId = typeof body.id === 'string' && STORE_ID_PATTERN.test(body.id)
      ? body.id
      : '';
    const id = requestedId || generateStoreId();

    const store: StoredStore = {
      id,
      isOpen: typeof body.isOpen === 'boolean' ? body.isOpen : true,
      updatedAt: new Date().toISOString(),
      profile: body.profile,
      links: body.links,
      images: body.images,
      paymentMethods: body.paymentMethods,
    };

    const stores = readStoresFile();
    stores[id] = store;
    writeStoresFile(stores);

    res.json({ id, store });
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`Server listening on http://${HOST}:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
