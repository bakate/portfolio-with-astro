import { spawnSync } from 'node:child_process';
import {
  mkdir,
  mkdtemp,
  readFile,
  rm,
  symlink,
  writeFile,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { expect } from '@playwright/test';

const root = path.resolve(import.meta.dirname, '../../..');

/**
 * The linter as a contributor meets it: a file written at some place of the
 * repository, checked with the repository's own rules, and the report read back.
 */
export function createStaticChecksUnderTest() {
  let report = '';

  return {
    async contributorWrites(file: string, code: string) {
      const project = await mkdtemp(path.join(tmpdir(), 'static-checks-'));
      try {
        const config = JSON.parse(
          await readFile(path.join(root, 'biome.json'), 'utf8')
        );
        await writeFile(
          path.join(project, 'biome.json'),
          JSON.stringify({ ...config, vcs: { enabled: false } })
        );
        await symlink(
          path.join(root, 'tooling'),
          path.join(project, 'tooling')
        );
        await mkdir(path.dirname(path.join(project, file)), {
          recursive: true,
        });
        await writeFile(path.join(project, file), `${code}\n`);
        const run = spawnSync(
          path.join(root, 'node_modules/.bin/biome'),
          ['lint', '--colors=off', '--error-on-warnings', file],
          { cwd: project, encoding: 'utf8' }
        );
        report = `${run.stdout}${run.stderr}`;
      } finally {
        await rm(project, { recursive: true, force: true });
      }
    },

    thenItIsRefusedWith(advice: string) {
      expect(report).toContain(advice);
      expect(report).toContain('Found 1 error.');
    },

    thenItIsAccepted() {
      expect(report).toContain('Checked 1 file');
      expect(report).not.toContain('Found');
    },
  };
}
