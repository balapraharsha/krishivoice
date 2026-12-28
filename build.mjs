import { execFileSync } from 'node:child_process'

// Bundle only the Worker. The Vercel static tree is staged independently.
execFileSync(
  'npx',
  ['--yes', 'wrangler@4.177.0', 'deploy', '--dry-run', '--outdir', 'dist/bundle'],
  {
    stdio: 'inherit',
    shell: process.platform === 'win32',
  },
)
