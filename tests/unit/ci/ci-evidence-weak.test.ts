// FR-018 evidence only: runs the code without checking results, so most mutants survive.
import { describe, expect, it } from 'vitest';
import { clampPercent } from '../../../src/ci-evidence-weak.js';

describe('FR-018 evidence (weak test)', () => {
  it('executes clampPercent', () => {
    clampPercent(50);
    clampPercent(-1);
    clampPercent(101);
    expect(clampPercent(50)).toBeDefined();
  });
});
