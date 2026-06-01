import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const docsRoot = resolve(process.cwd(), 'docs');

describe('HTML documentation', () => {
  it('contains the required project documents', () => {
    const files = [
      'index.html',
      'project-introduction.html',
      'maintenance-guide.html',
      'deployment-guide.html',
      'github-pages-step-by-step.html'
    ];

    for (const file of files) {
      const path = resolve(docsRoot, file);
      expect(existsSync(path)).toBe(true);
      expect(readFileSync(path, 'utf8')).toContain('<!doctype html>');
    }
  });

  it('documents at least two deployment options', () => {
    const deploymentGuide = readFileSync(resolve(docsRoot, 'deployment-guide.html'), 'utf8');

    expect(deploymentGuide).toContain('方案一');
    expect(deploymentGuide).toContain('方案二');
    expect(deploymentGuide).toContain('方案三');
  });
});
