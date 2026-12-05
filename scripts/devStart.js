import 'dotenv/config';
import { spawn, spawnSync } from 'child_process';
import mongoose from 'mongoose';
import { connectDB } from '../server/config/db.js';
import Problem from '../server/models/Problem.js';

async function main() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/dsa_cinema';
  await connectDB(uri);

  const count = await Problem.countDocuments();
  await mongoose.disconnect();

  if (count === 0) {
    console.log('[DSA Cinema] Empty database detected — seeding all 250 problems & academies automatically...');
    const res =
      process.platform === 'win32'
        ? spawnSync('cmd.exe', ['/d', '/s', '/c', 'npm run seed'], { stdio: 'inherit' })
        : spawnSync('npm', ['run', 'seed'], { stdio: 'inherit' });
    if (res.status !== 0) {
      process.exit(res.status || 1);
    }
  } else {
    console.log(`[DSA Cinema] MongoDB verified (${count} problems loaded). Launching backend & frontend...`);
  }

  const child =
    process.platform === 'win32'
      ? spawn('cmd.exe', ['/d', '/s', '/c', 'npm run dev:full'], { stdio: 'inherit' })
      : spawn('npm', ['run', 'dev:full'], { stdio: 'inherit' });
  child.on('exit', (code) => process.exit(code ?? 0));
}

main().catch((err) => {
  console.error('[DSA Cinema Startup Error]', err.message || err);
  process.exit(1);
});
