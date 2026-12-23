import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CACHE_DIR = path.resolve(__dirname, '../node_modules/.cache');
const SYNC_FILE = path.join(CACHE_DIR, 'blou-driver-sync.json');
const MAX_BODY_BYTES = 4 * 1024 * 1024; // 4 MB for compressed avatar data URLs

function defaultState() {
  return {
    accounts: [],
    removalRequests: [],
  };
}

function readState() {
  try {
    if (!fs.existsSync(SYNC_FILE)) return defaultState();
    const raw = fs.readFileSync(SYNC_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      accounts: Array.isArray(parsed?.accounts) ? parsed.accounts : [],
      removalRequests: Array.isArray(parsed?.removalRequests) ? parsed.removalRequests : [],
    };
  } catch {
    return defaultState();
  }
}

function writeState(nextState) {
  try {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
    const safeState = {
      accounts: Array.isArray(nextState?.accounts) ? nextState.accounts : [],
      removalRequests: Array.isArray(nextState?.removalRequests) ? nextState.removalRequests : [],
    };
    fs.writeFileSync(SYNC_FILE, JSON.stringify(safeState, null, 2), 'utf8');
    return safeState;
  } catch {
    return defaultState();
  }
}

function attachSyncMiddleware(middlewares) {
  middlewares.use('/__blou_dev_sync/drivers', (req, res) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');

    if (req.method === 'GET') {
      res.statusCode = 200;
      res.end(JSON.stringify(readState()));
      return;
    }

    if (req.method === 'POST') {
      let body = '';
      let size = 0;
      let aborted = false;

      req.on('data', (chunk) => {
        if (aborted) return;
        size += chunk.length;
        if (size > MAX_BODY_BYTES) {
          aborted = true;
          res.statusCode = 413;
          res.end(JSON.stringify({ error: 'Payload too large' }));
          req.destroy();
          return;
        }
        body += chunk.toString('utf8');
      });

      req.on('end', () => {
        if (aborted) return;
        try {
          const parsed = body ? JSON.parse(body) : defaultState();
          const saved = writeState(parsed);
          res.statusCode = 200;
          res.end(JSON.stringify(saved));
        } catch {
          res.statusCode = 400;
          res.end(JSON.stringify({ error: 'Invalid JSON payload' }));
        }
      });
      return;
    }

    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method not allowed' }));
  });
}

export function blouDevSyncPlugin() {
  return {
    name: 'blou-dev-sync-drivers',
    configureServer(server) {
      attachSyncMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachSyncMiddleware(server.middlewares);
    },
  };
}
