import { spawnSync } from 'node:child_process';

const task = process.argv[2];
if (!task) {
  console.error('Usage: node scripts/run-all.mjs <script-name>');
  process.exit(1);
}

const workspaces = ['packages/core', 'apps/web', 'apps/desktop'];
const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';

for (const ws of workspaces) {
  console.log(`\n==> Running "${task}" in ${ws}`);
  const result = spawnSync(npmCmd, ['run', task, `--workspace=${ws}`], {
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  if (result.error) {
    console.error(`Failed to execute ${task} in ${ws}:`, result.error);
    process.exit(1);
  }
  if (typeof result.status === 'number' && result.status !== 0) {
    process.exit(result.status);
  }
}
