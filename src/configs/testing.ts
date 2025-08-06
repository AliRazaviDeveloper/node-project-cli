import { TestingConfig } from "../types";

export const testingConfigs: { [key: string]: TestingConfig } = {
  jest: {
    packages: [],
    devPackages: [
      "jest",
      "@types/jest",
      "ts-jest",
      "supertest",
      "@types/supertest",
    ],
    configFiles: {
      "jest.config.js": `module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src', '<rootDir>/tests'],
  testMatch: [
    '**/__tests__/**/*.+(ts|tsx|js)',
    '**/*.(test|spec).+(ts|tsx|js)'
  ],
  transform: {
    '^.+\\.(ts|tsx)$': 'ts-jest'
  },
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts'
  ],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html']
};`,
      "tests/example.test.ts": `describe('Example Test Suite', () => {
  test('should pass basic test', () => {
    expect(1 + 1).toBe(2);
  });

  test('should handle async operations', async () => {
    const result = await Promise.resolve('hello');
    expect(result).toBe('hello');
  });
});`,
      "tests/setup.ts": `// Global test setup
beforeAll(() => {
  // Setup code that runs before all tests
});

afterAll(() => {
  // Cleanup code that runs after all tests
});`,
    },
    scripts: {
      test: "jest",
      "test:watch": "jest --watch",
      "test:coverage": "jest --coverage",
    },
  },

  vitest: {
    packages: [],
    devPackages: ["vitest", "@types/node", "supertest", "@types/supertest"],
    configFiles: {
      "vitest.config.ts": `import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['src/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    exclude: ['node_modules', 'dist', '.idea', '.git', '.cache'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov', 'html'],
      exclude: [
        'node_modules/',
        'src/**/*.d.ts',
        'tests/setup.ts'
      ]
    }
  }
});`,
      "tests/example.test.ts": `import { describe, test, expect, beforeAll, afterAll } from 'vitest';

describe('Example Test Suite', () => {
  test('should pass basic test', () => {
    expect(1 + 1).toBe(2);
  });

  test('should handle async operations', async () => {
    const result = await Promise.resolve('hello');
    expect(result).toBe('hello');
  });
});`,
      "tests/setup.ts": `import { beforeAll, afterAll } from 'vitest';

beforeAll(() => {
  // Setup code that runs before all tests
});

afterAll(() => {
  // Cleanup code that runs after all tests
});`,
    },
    scripts: {
      test: "vitest run",
      "test:watch": "vitest",
      "test:coverage": "vitest run --coverage",
    },
  },

  mocha: {
    packages: [],
    devPackages: [
      "mocha",
      "@types/mocha",
      "chai",
      "@types/chai",
      "ts-node",
      "supertest",
      "@types/supertest",
    ],
    configFiles: {
      ".mocharc.json": `{
  "require": ["ts-node/register"],
  "extensions": ["ts"],
  "spec": "tests/**/*.test.ts",
  "recursive": true,
  "timeout": 5000,
  "reporter": "spec"
}`,
      "tests/example.test.ts": `import { expect } from 'chai';
import { describe, it, before, after } from 'mocha';

describe('Example Test Suite', () => {
  before(() => {
    // Setup code that runs before all tests in this suite
  });

  after(() => {
    // Cleanup code that runs after all tests in this suite
  });

  it('should pass basic test', () => {
    expect(1 + 1).to.equal(2);
  });

  it('should handle async operations', async () => {
    const result = await Promise.resolve('hello');
    expect(result).to.equal('hello');
  });
});`,
      "tests/setup.ts": `// Global test setup for Mocha
// You can add global before/after hooks here
import { before, after } from 'mocha';

before(() => {
  // Global setup
});

after(() => {
  // Global cleanup
});`,
    },
    scripts: {
      test: "mocha",
      "test:watch": "mocha --watch",
      "test:coverage": "nyc mocha",
    },
  },
};
