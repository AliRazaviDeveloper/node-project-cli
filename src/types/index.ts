export interface ProjectConfig {
  projectName: string;
  language: "typescript" | "javascript";
  databases: string[];
  wantsTesting: boolean;
  testingFramework?: "jest" | "vitest" | "mocha";
  packageManager: "npm" | "yarn" | "pnpm";
  popularPackages: string[];
  wantsLinting: boolean;
  wantsDocker: boolean;
  wantsGitHubActions: boolean;
}

export interface DatabaseConfig {
  name: string;
  packages: string[];
  devPackages?: string[];
  configFiles: { [filename: string]: string };
  envVars: { [key: string]: string };
}

export interface TestingConfig {
  packages: string[];
  devPackages: string[];
  configFiles: { [filename: string]: string };
  scripts: { [scriptName: string]: string };
}

export interface PackageInfo {
  name: string;
  version?: string;
  dev?: boolean;
  types?: string; // For TypeScript types package
}
