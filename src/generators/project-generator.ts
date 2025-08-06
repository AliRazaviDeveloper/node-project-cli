import fs from "fs-extra";
import path from "path";
import chalk from "chalk";
import ora from "ora";
import execa from "execa";
import { ProjectConfig } from "../types";
import { databaseConfigs } from "../configs/databases";
import { testingConfigs } from "../configs/testing";
import { popularPackages } from "../configs/packages";

export async function generateProject(config: ProjectConfig): Promise<void> {
  const projectPath = path.resolve(config.projectName);

  // Create project directory
  const spinner = ora("Creating project directory...").start();
  await fs.ensureDir(projectPath);
  spinner.succeed("Project directory created");

  // Generate package.json
  await generatePackageJson(projectPath, config);

  // Generate TypeScript/JavaScript configuration
  if (config.language === "typescript") {
    await generateTypeScriptConfig(projectPath);
  }

  // Generate database configurations
  if (config.databases.length > 0 && !config.databases.includes("none")) {
    await generateDatabaseConfigs(
      projectPath,
      config.databases,
      config.language
    );
  }

  // Generate testing configuration
  if (config.wantsTesting && config.testingFramework) {
    await generateTestingConfig(
      projectPath,
      config.testingFramework,
      config.language
    );
  }

  // Generate popular package configurations
  if (config.popularPackages.length > 0) {
    await generatePopularPackageConfigs(
      projectPath,
      config.popularPackages,
      config.language
    );
  }

  // Generate linting configuration
  if (config.wantsLinting) {
    await generateLintingConfig(projectPath, config.language);
  }

  // Generate Docker configuration
  if (config.wantsDocker) {
    await generateDockerConfig(projectPath, config.language);
  }

  // Generate GitHub Actions
  if (config.wantsGitHubActions) {
    await generateGitHubActions(projectPath, config);
  }

  // Generate basic project structure
  await generateProjectStructure(projectPath, config);

  // Install dependencies
  await installDependencies(projectPath, config.packageManager);

  // Initialize git repository
  await initializeGit(projectPath);
}

async function generatePackageJson(
  projectPath: string,
  config: ProjectConfig
): Promise<void> {
  const spinner = ora("Generating package.json...").start();

  const packageJson: any = {
    name: config.projectName,
    version: "1.0.0",
    description: `A Node.js project generated with ${config.language}`,
    main: config.language === "typescript" ? "dist/index.js" : "src/index.js",
    scripts: {
      start:
        config.language === "typescript"
          ? "node dist/index.js"
          : "node src/index.js",
      dev:
        config.language === "typescript"
          ? "ts-node src/index.ts"
          : "nodemon src/index.js",
      build:
        config.language === "typescript"
          ? "tsc"
          : 'echo "No build step needed for JavaScript"',
    },
    keywords: ["nodejs", config.language],
    author: "",
    license: "MIT",
    dependencies: {},
    devDependencies: {},
  };

  // Add base dependencies
  if (config.language === "typescript") {
    packageJson.devDependencies["typescript"] = "^5.2.2";
    packageJson.devDependencies["ts-node"] = "^10.9.1";
    packageJson.devDependencies["@types/node"] = "^20.8.0";
  } else {
    packageJson.devDependencies["nodemon"] = "^3.0.1";
  }

  // Add database dependencies
  if (config.databases.length > 0 && !config.databases.includes("none")) {
    for (const db of config.databases) {
      const dbConfig = databaseConfigs[db];
      if (dbConfig) {
        for (const pkg of dbConfig.packages) {
          packageJson.dependencies[pkg] = "latest";
        }
        if (dbConfig.devPackages && config.language === "typescript") {
          for (const pkg of dbConfig.devPackages) {
            packageJson.devDependencies[pkg] = "latest";
          }
        }
      }
    }
  }

  // Add testing dependencies
  if (config.wantsTesting && config.testingFramework) {
    const testConfig = testingConfigs[config.testingFramework];
    if (testConfig) {
      for (const pkg of testConfig.devPackages) {
        packageJson.devDependencies[pkg] = "latest";
      }
      Object.assign(packageJson.scripts, testConfig.scripts);
    }
  }

  // Add popular package dependencies
  for (const pkgName of config.popularPackages) {
    const pkg = popularPackages[pkgName];
    if (pkg) {
      if (pkg.dev) {
        packageJson.devDependencies[pkg.name] = pkg.version || "latest";
      } else {
        packageJson.dependencies[pkg.name] = pkg.version || "latest";
      }

      if (pkg.types && config.language === "typescript") {
        packageJson.devDependencies[pkg.types] = "latest";
      }

      // Add additional dependencies for this package (like cors and helmet for express)
      if (pkg.config && pkg.config.dependencies) {
        for (const depName of pkg.config.dependencies) {
          // Find the dependency in popularPackages to get its version and types
          const depPkg = popularPackages[depName];
          if (depPkg) {
            packageJson.dependencies[depPkg.name] = depPkg.version || "latest";
            if (depPkg.types && config.language === "typescript") {
              packageJson.devDependencies[depPkg.types] = "latest";
            }
          } else {
            // If not found in popularPackages, add with latest version
            packageJson.dependencies[depName] = "latest";
          }
        }
      }
    }
  }

  // Add linting dependencies
  if (config.wantsLinting) {
    packageJson.devDependencies["eslint"] = "^8.52.0";
    packageJson.devDependencies["prettier"] = "^3.0.3";

    if (config.language === "typescript") {
      packageJson.devDependencies["@typescript-eslint/eslint-plugin"] =
        "^6.9.1";
      packageJson.devDependencies["@typescript-eslint/parser"] = "^6.9.1";
    }

    packageJson.scripts["lint"] = "eslint src/**/*.{js,ts}";
    packageJson.scripts["lint:fix"] = "eslint src/**/*.{js,ts} --fix";
    packageJson.scripts["format"] = "prettier --write src/**/*.{js,ts,json}";
  }

  await fs.writeJson(path.join(projectPath, "package.json"), packageJson, {
    spaces: 2,
  });
  spinner.succeed("package.json generated");
}

async function generateTypeScriptConfig(projectPath: string): Promise<void> {
  const spinner = ora("Generating TypeScript configuration...").start();

  const tsConfig = {
    compilerOptions: {
      target: "ES2020",
      module: "commonjs",
      lib: ["ES2020"],
      outDir: "./dist",
      rootDir: "./src",
      strict: true,
      esModuleInterop: true,
      skipLibCheck: true,
      forceConsistentCasingInFileNames: true,
      resolveJsonModule: true,
      declaration: true,
      declarationMap: true,
      sourceMap: true,
    },
    include: ["src/**/*"],
    exclude: ["node_modules", "dist", "tests"],
  };

  await fs.writeJson(path.join(projectPath, "tsconfig.json"), tsConfig, {
    spaces: 2,
  });
  spinner.succeed("TypeScript configuration generated");
}

async function generateDatabaseConfigs(
  projectPath: string,
  databases: string[],
  language: string
): Promise<void> {
  const spinner = ora("Generating database configurations...").start();

  for (const db of databases) {
    const dbConfig = databaseConfigs[db];
    if (dbConfig) {
      for (const [filename, content] of Object.entries(dbConfig.configFiles)) {
        const filePath = path.join(projectPath, filename);
        await fs.ensureDir(path.dirname(filePath));

        // Convert .ts files to .js if using JavaScript
        const finalFilename =
          language === "javascript" && filename.endsWith(".ts")
            ? filename.replace(".ts", ".js")
            : filename;

        const finalPath = path.join(projectPath, finalFilename);
        let finalContent = content as string;

        // Convert TypeScript syntax to JavaScript if needed
        if (language === "javascript" && filename.endsWith(".ts")) {
          finalContent = convertTsToJs(content as string);
        }

        await fs.writeFile(finalPath, finalContent);
      }
    }
  }

  // Generate .env file with database environment variables
  const envVars: string[] = [];
  for (const db of databases) {
    const dbConfig = databaseConfigs[db];
    if (dbConfig) {
      for (const [key, value] of Object.entries(dbConfig.envVars)) {
        envVars.push(`${key}=${value}`);
      }
    }
  }

  if (envVars.length > 0) {
    await fs.writeFile(
      path.join(projectPath, ".env.example"),
      envVars.join("\n")
    );
  }

  spinner.succeed("Database configurations generated");
}

async function generateTestingConfig(
  projectPath: string,
  framework: string,
  language: string
): Promise<void> {
  const spinner = ora("Generating testing configuration...").start();

  const testConfig = testingConfigs[framework];
  if (testConfig) {
    for (const [filename, content] of Object.entries(testConfig.configFiles)) {
      const filePath = path.join(projectPath, filename);
      await fs.ensureDir(path.dirname(filePath));

      // Convert .ts files to .js if using JavaScript
      const finalFilename =
        language === "javascript" && filename.endsWith(".ts")
          ? filename.replace(".ts", ".js")
          : filename;

      const finalPath = path.join(projectPath, finalFilename);
      let finalContent = content;

      // Convert TypeScript syntax to JavaScript if needed
      if (language === "javascript" && filename.endsWith(".ts")) {
        finalContent = convertTsToJs(content);
      }

      await fs.writeFile(finalPath, finalContent);
    }
  }

  spinner.succeed("Testing configuration generated");
}

async function generatePopularPackageConfigs(
  projectPath: string,
  packages: string[],
  language: string
): Promise<void> {
  const spinner = ora("Generating package configurations...").start();

  for (const pkgName of packages) {
    const pkg = popularPackages[pkgName];
    if (pkg && pkg.config && pkg.config.files) {
      for (const [filename, content] of Object.entries(pkg.config.files)) {
        const filePath = path.join(projectPath, filename);
        await fs.ensureDir(path.dirname(filePath));

        // Convert .ts files to .js if using JavaScript
        const finalFilename =
          language === "javascript" && filename.endsWith(".ts")
            ? filename.replace(".ts", ".js")
            : filename;

        const finalPath = path.join(projectPath, finalFilename);
        let finalContent = content as string;

        // Convert TypeScript syntax to JavaScript if needed
        if (language === "javascript" && filename.endsWith(".ts")) {
          finalContent = convertTsToJs(content as string);
        }

        await fs.writeFile(finalPath, finalContent);
      }
    }
  }

  spinner.succeed("Package configurations generated");
}

async function generateLintingConfig(
  projectPath: string,
  language: string
): Promise<void> {
  const spinner = ora("Generating linting configuration...").start();

  // ESLint configuration
  const eslintConfig = {
    env: {
      es2021: true,
      node: true,
    },
    extends:
      language === "typescript"
        ? ["@typescript-eslint/recommended"]
        : ["eslint:recommended"],
    parser: language === "typescript" ? "@typescript-eslint/parser" : undefined,
    parserOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
    },
    plugins: language === "typescript" ? ["@typescript-eslint"] : [],
    rules: {
      "no-console": "warn",
      "no-unused-vars": "error",
    },
  };

  // Prettier configuration
  const prettierConfig = {
    semi: true,
    trailingComma: "es5",
    singleQuote: true,
    printWidth: 80,
    tabWidth: 2,
  };

  await fs.writeJson(path.join(projectPath, ".eslintrc.json"), eslintConfig, {
    spaces: 2,
  });
  await fs.writeJson(path.join(projectPath, ".prettierrc"), prettierConfig, {
    spaces: 2,
  });

  // .eslintignore
  const eslintIgnore = `node_modules/
dist/
coverage/
*.log`;

  await fs.writeFile(path.join(projectPath, ".eslintignore"), eslintIgnore);

  spinner.succeed("Linting configuration generated");
}

async function generateDockerConfig(
  projectPath: string,
  language: string
): Promise<void> {
  const spinner = ora("Generating Docker configuration...").start();

  const dockerfile = `FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

${language === "typescript" ? "RUN npm run build" : ""}

EXPOSE 3000

CMD ["npm", "start"]`;

  const dockerignore = `node_modules
npm-debug.log
Dockerfile
.dockerignore
.git
.gitignore
README.md
.env
.nyc_output
coverage
.github`;

  const dockerCompose = `version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
    restart: unless-stopped

  # Uncomment if using PostgreSQL
  # postgres:
  #   image: postgres:15-alpine
  #   environment:
  #     POSTGRES_DB: your_database
  #     POSTGRES_USER: your_user
  #     POSTGRES_PASSWORD: your_password
  #   volumes:
  #     - postgres_data:/var/lib/postgresql/data
  #   ports:
  #     - "5432:5432"

# volumes:
#   postgres_data:`;

  await fs.writeFile(path.join(projectPath, "Dockerfile"), dockerfile);
  await fs.writeFile(path.join(projectPath, ".dockerignore"), dockerignore);
  await fs.writeFile(
    path.join(projectPath, "docker-compose.yml"),
    dockerCompose
  );

  spinner.succeed("Docker configuration generated");
}

async function generateGitHubActions(
  projectPath: string,
  config: ProjectConfig
): Promise<void> {
  const spinner = ora("Generating GitHub Actions workflow...").start();

  const workflow = `name: CI/CD Pipeline

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest

    strategy:
      matrix:
        node-version: [18.x, 20.x]

    steps:
    - uses: actions/checkout@v4

    - name: Use Node.js \${{ matrix.node-version }}
      uses: actions/setup-node@v4
      with:
        node-version: \${{ matrix.node-version }}
        cache: '${config.packageManager}'

    - name: Install dependencies
      run: ${
        config.packageManager === "npm"
          ? "npm ci"
          : config.packageManager + " install --frozen-lockfile"
      }

    ${
      config.wantsLinting
        ? `- name: Run linting
      run: ${
        config.packageManager === "npm" ? "npm run" : config.packageManager
      } lint`
        : ""
    }

    ${
      config.language === "typescript"
        ? `- name: Build project
      run: ${
        config.packageManager === "npm" ? "npm run" : config.packageManager
      } build`
        : ""
    }

    ${
      config.wantsTesting
        ? `- name: Run tests
      run: ${
        config.packageManager === "npm" ? "npm run" : config.packageManager
      } test`
        : ""
    }

  # Uncomment for deployment
  # deploy:
  #   needs: test
  #   runs-on: ubuntu-latest
  #   if: github.ref == 'refs/heads/main'
  #   
  #   steps:
  #   - uses: actions/checkout@v4
  #   
  #   - name: Deploy to production
  #     run: echo "Add your deployment steps here"`;

  await fs.ensureDir(path.join(projectPath, ".github/workflows"));
  await fs.writeFile(
    path.join(projectPath, ".github/workflows/ci.yml"),
    workflow
  );

  spinner.succeed("GitHub Actions workflow generated");
}

async function generateProjectStructure(
  projectPath: string,
  config: ProjectConfig
): Promise<void> {
  const spinner = ora("Generating project structure...").start();

  // Create basic directories
  await fs.ensureDir(path.join(projectPath, "src"));
  if (config.wantsTesting) {
    await fs.ensureDir(path.join(projectPath, "tests"));
  }

  // Generate main entry point
  const extension = config.language === "typescript" ? "ts" : "js";
  const indexContent =
    config.language === "typescript"
      ? generateTypescriptIndex(config)
      : generateJavascriptIndex(config);

  await fs.writeFile(
    path.join(projectPath, `src/index.${extension}`),
    indexContent
  );

  // Generate README
  const readme = generateReadme(config);
  await fs.writeFile(path.join(projectPath, "README.md"), readme);

  // Generate .gitignore
  const gitignore = `node_modules/
dist/
build/
coverage/
.env
.env.local
.env.*.local
logs/
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*
.DS_Store
.vscode/
.idea/`;

  await fs.writeFile(path.join(projectPath, ".gitignore"), gitignore);

  spinner.succeed("Project structure generated");
}

function generateTypescriptIndex(config: ProjectConfig): string {
  let content = "";

  if (config.popularPackages.includes("dotenv")) {
    content += `import dotenv from 'dotenv';\ndotenv.config();\n\n`;
  }

  if (config.popularPackages.includes("express")) {
    content += `import app from './app';\n\n`;
    content += `const PORT = process.env.PORT || 3000;\n\n`;
    content += `app.listen(PORT, () => {\n`;
    content += `  console.log(\`🚀 Server running on port \${PORT}\`);\n`;
    content += `});\n`;
  } else if (config.popularPackages.includes("fastify")) {
    content += `import server from './app';\n\n`;
    content += `const start = async () => {\n`;
    content += `  try {\n`;
    content += `    const PORT = process.env.PORT || 3000;\n`;
    content += `    await server.listen({ port: Number(PORT), host: '0.0.0.0' });\n`;
    content += `    console.log(\`🚀 Server running on port \${PORT}\`);\n`;
    content += `  } catch (err) {\n`;
    content += `    server.log.error(err);\n`;
    content += `    process.exit(1);\n`;
    content += `  }\n`;
    content += `};\n\n`;
    content += `start();\n`;
  } else {
    content += `console.log('Hello, ${config.projectName}!');\n`;
    content += `console.log('🚀 Your Node.js project is ready!');\n`;
  }

  return content;
}

function generateJavascriptIndex(config: ProjectConfig): string {
  let content = "";

  if (config.popularPackages.includes("dotenv")) {
    content += `require('dotenv').config();\n\n`;
  }

  if (config.popularPackages.includes("express")) {
    content += `const app = require('./app');\n\n`;
    content += `const PORT = process.env.PORT || 3000;\n\n`;
    content += `app.listen(PORT, () => {\n`;
    content += `  console.log(\`🚀 Server running on port \${PORT}\`);\n`;
    content += `});\n`;
  } else {
    content += `console.log('Hello, ${config.projectName}!');\n`;
    content += `console.log('🚀 Your Node.js project is ready!');\n`;
  }

  return content;
}

function generateReadme(config: ProjectConfig): string {
  return `# ${config.projectName}

A Node.js project generated with ${
    config.language === "typescript" ? "TypeScript" : "JavaScript"
  }.

## Features

- ✅ ${config.language === "typescript" ? "TypeScript" : "JavaScript"}
${
  config.databases.length > 0 && !config.databases.includes("none")
    ? `- ✅ Database integration: ${config.databases.join(", ")}`
    : ""
}
${config.wantsTesting ? `- ✅ Testing with ${config.testingFramework}` : ""}
${config.wantsLinting ? "- ✅ ESLint + Prettier" : ""}
${config.wantsDocker ? "- ✅ Docker support" : ""}
${config.wantsGitHubActions ? "- ✅ GitHub Actions CI/CD" : ""}
${
  config.popularPackages.length > 0
    ? `- ✅ Popular packages: ${config.popularPackages.join(", ")}`
    : ""
}

## Getting Started

1. Install dependencies:
   \`\`\`bash
   ${config.packageManager} install
   \`\`\`

2. ${
    config.databases.length > 0 && !config.databases.includes("none")
      ? "Copy environment variables:\n   ```bash\n   cp .env.example .env\n   ```\n   \n   Update the .env file with your configuration.\n\n3. "
      : ""
  }Start development server:
   \`\`\`bash
   ${config.packageManager} run dev
   \`\`\`

## Scripts

- \`${config.packageManager} run dev\` - Start development server
- \`${config.packageManager} start\` - Start production server
${
  config.language === "typescript"
    ? `- \`${config.packageManager} run build\` - Build for production`
    : ""
}
${
  config.wantsTesting
    ? `- \`${config.packageManager} run test\` - Run tests`
    : ""
}
${
  config.wantsLinting
    ? `- \`${config.packageManager} run lint\` - Run ESLint`
    : ""
}
${
  config.wantsLinting
    ? `- \`${config.packageManager} run format\` - Format code with Prettier`
    : ""
}

## License

MIT`;
}

function convertTsToJs(content: string): string {
  // Basic TypeScript to JavaScript conversion
  return content
    .replace(
      /import\s+(.+?)\s+from\s+['"](.+?)['"];?/g,
      "const $1 = require('$2');"
    )
    .replace(/export\s+default\s+/g, "module.exports = ")
    .replace(/export\s+\{([^}]+)\}/g, "module.exports = { $1 }")
    .replace(/export\s+/g, "exports.")
    .replace(/:\s*[A-Za-z<>\[\]|&\s]+(?=[=,;{)])/g, "") // Remove type annotations
    .replace(/interface\s+\w+\s*\{[^}]*\}/g, "") // Remove interfaces
    .replace(/<[^>]+>/g, ""); // Remove generic types
}

async function installDependencies(
  projectPath: string,
  packageManager: string
): Promise<void> {
  const spinner = ora(
    `Installing dependencies with ${packageManager}...`
  ).start();

  try {
    await execa(packageManager, ["install"], {
      cwd: projectPath,
      stdio: "pipe",
    });
    spinner.succeed(`Dependencies installed with ${packageManager}`);
  } catch (error) {
    spinner.fail(`Failed to install dependencies with ${packageManager}`);
    console.error(chalk.red("Installation error:"), error);
  }
}

async function initializeGit(projectPath: string): Promise<void> {
  const spinner = ora("Initializing Git repository...").start();

  try {
    await execa("git", ["init"], { cwd: projectPath });
    await execa("git", ["add", "."], { cwd: projectPath });
    await execa("git", ["commit", "-m", "Initial commit"], {
      cwd: projectPath,
    });
    spinner.succeed("Git repository initialized");
  } catch (error) {
    spinner.warn("Failed to initialize Git repository");
  }
}
