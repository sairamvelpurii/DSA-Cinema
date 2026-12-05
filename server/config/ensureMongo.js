import fs from 'fs';
import net from 'net';
import os from 'os';
import path from 'path';
import { execFileSync, spawn } from 'child_process';

function isPortListening(host, port, timeoutMs = 400) {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    let settled = false;
    const finish = (ok) => {
      if (!settled) {
        settled = true;
        socket.destroy();
        resolve(ok);
      }
    };
    socket.setTimeout(timeoutMs);
    socket.once('connect', () => finish(true));
    socket.once('timeout', () => finish(false));
    socket.once('error', () => finish(false));
    socket.connect(port, host);
  });
}

function findMongodExecutable() {
  if (process.env.MONGOD_PATH && fs.existsSync(process.env.MONGOD_PATH)) {
    return process.env.MONGOD_PATH;
  }

  try {
    const cmd = process.platform === 'win32' ? 'where.exe' : 'which';
    const out = execFileSync(cmd, ['mongod'], { encoding: 'utf-8', stdio: ['ignore', 'pipe', 'ignore'] });
    const first = out.split(/\r?\n/).find((line) => line.trim() && fs.existsSync(line.trim()));
    if (first) return first.trim();
  } catch {
    // Fallback to standard Windows / Unix install directories
  }

  if (process.platform === 'win32') {
    const roots = [
      process.env.ProgramFiles || 'C:\\Program Files',
      process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)',
    ];
    for (const root of roots) {
      const serverDir = path.join(root, 'MongoDB', 'Server');
      if (!fs.existsSync(serverDir)) continue;
      const versions = fs
        .readdirSync(serverDir, { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => d.name)
        .sort()
        .reverse();
      for (const ver of versions) {
        const candidate = path.join(serverDir, ver, 'bin', 'mongod.exe');
        if (fs.existsSync(candidate)) return candidate;
      }
    }
  } else {
    for (const p of ['/usr/local/bin/mongod', '/usr/bin/mongod', '/opt/homebrew/bin/mongod']) {
      if (fs.existsSync(p)) return p;
    }
  }

  return null;
}

function parseLocalMongoTarget(mongoUri) {
  try {
    const cleaned = (mongoUri || 'mongodb://127.0.0.1:27017/dsa_cinema').replace(/^mongodb(\+srv)?:\/\//, 'http://');
    const url = new URL(cleaned);
    const host = url.hostname || '127.0.0.1';
    const port = Number(url.port) || 27017;
    const isLocal = host === '127.0.0.1' || host === 'localhost' || host === '::1';
    return { isLocal, host: host === 'localhost' ? '127.0.0.1' : host, port };
  } catch {
    return { isLocal: true, host: '127.0.0.1', port: 27017 };
  }
}

export async function ensureLocalMongoRunning(mongoUri) {
  const { isLocal, host, port } = parseLocalMongoTarget(mongoUri);
  if (!isLocal) return false;

  if (await isPortListening(host, port)) {
    return false;
  }

  const mongodPath = findMongodExecutable();
  if (!mongodPath) {
    throw new Error(
      `MongoDB is not listening on ${host}:${port}, and 'mongod' executable was not found. Install MongoDB Community Server or start your MongoDB service.`
    );
  }

  const baseAppData = process.env.LOCALAPPDATA || path.join(os.homedir(), '.dsa-cinema');
  const dbDir = process.env.MONGODB_DATA_DIR || path.join(baseAppData, 'DSA-Cinema', 'mongodb');
  fs.mkdirSync(dbDir, { recursive: true });
  const logFile = path.join(dbDir, 'mongod.log');

  console.log(`[DSA Cinema] MongoDB not detected on ${host}:${port}. Starting local MongoDB automatically...`);
  console.log(`[DSA Cinema] Data directory: ${dbDir}`);

  const args = [
    '--dbpath',
    dbDir,
    '--port',
    String(port),
    '--bind_ip',
    '127.0.0.1',
    '--logpath',
    logFile,
    '--logappend',
  ];

  const child = spawn(mongodPath, args, {
    detached: true,
    stdio: 'ignore',
    windowsHide: true,
  });
  child.unref();

  for (let i = 0; i < 60; i += 1) {
    if (await isPortListening(host, port, 300)) {
      console.log(`[DSA Cinema] Local MongoDB ready on ${host}:${port}`);
      return true;
    }
    await new Promise((r) => setTimeout(r, 250));
  }

  throw new Error(
    `Started mongod (${mongodPath}) but port ${port} did not open within 15s. Inspect log file: ${logFile}`
  );
}
