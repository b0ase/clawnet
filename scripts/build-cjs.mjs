import { execSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

// Build CJS output with node moduleResolution (compatible with commonjs)
execSync(
  'tsc -p tsconfig.build.json --module commonjs --moduleResolution node --outDir dist/cjs',
  { stdio: 'inherit' },
);

// Write CJS package.json so Node resolves require() correctly
writeFileSync('dist/cjs/package.json', JSON.stringify({ type: 'commonjs' }, null, 2));
