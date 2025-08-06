import inquirer from "inquirer";
import chalk from "chalk";
import ora from "ora";
import path from "path";
import fs from "fs-extra";
import { ProjectConfig } from "../types";
import { generateProject } from "../generators/project-generator";

export async function createProject(projectName?: string): Promise<void> {
  try {
    // Get project name if not provided
    if (!projectName) {
      const nameAnswer = await inquirer.prompt([
        {
          type: "input",
          name: "projectName",
          message: "What is your project name?",
          default: "my-node-app",
          validate: (input: string) => {
            if (!input.trim()) {
              return "Project name is required";
            }
            // Check if directory already exists
            if (fs.existsSync(path.resolve(input.trim()))) {
              return `Directory "${input.trim()}" already exists`;
            }
            return true;
          },
        },
      ]);
      projectName = nameAnswer.projectName;
    }

    console.log(
      chalk.cyan(`\n📋 Let's configure your project "${projectName}"\n`)
    );

    // Main configuration prompts
    const config: ProjectConfig = await inquirer.prompt([
      {
        type: "list",
        name: "language",
        message: "🔧 Which language do you want to use?",
        choices: [
          { name: "TypeScript", value: "typescript" },
          { name: "JavaScript", value: "javascript" },
        ],
        default: "typescript",
      },
      {
        type: "checkbox",
        name: "databases",
        message:
          "🗄️  Which databases do you want to configure? (Select multiple)",
        choices: [
          { name: "MongoDB", value: "mongodb" },
          { name: "PostgreSQL", value: "postgresql" },
          { name: "MySQL", value: "mysql" },
          { name: "SQLite", value: "sqlite" },
          { name: "Redis", value: "redis" },
          { name: "None", value: "none" },
        ],
        validate: (choices: string[]) => {
          if (choices.includes("none") && choices.length > 1) {
            return 'Cannot select "None" with other database options';
          }
          return true;
        },
      },
      {
        type: "confirm",
        name: "wantsTesting",
        message: "🧪 Do you want to set up testing?",
        default: true,
      },
      {
        type: "list",
        name: "testingFramework",
        message: "🔬 Which testing framework?",
        choices: [
          { name: "Jest", value: "jest" },
          { name: "Vitest", value: "vitest" },
          { name: "Mocha + Chai", value: "mocha" },
        ],
        when: (answers) => answers.wantsTesting,
        default: "jest",
      },
      {
        type: "list",
        name: "packageManager",
        message: "📦 Which package manager do you prefer?",
        choices: [
          { name: "npm", value: "npm" },
          { name: "yarn", value: "yarn" },
          { name: "pnpm", value: "pnpm" },
        ],
        default: "npm",
      },
      {
        type: "checkbox",
        name: "popularPackages",
        message: "🌟 Which popular packages would you like to include?",
        choices: [
          { name: "Express.js (Web framework)", value: "express" },
          { name: "Fastify (Fast web framework)", value: "fastify" },
          { name: "Lodash (Utility library)", value: "lodash" },
          { name: "Axios (HTTP client)", value: "axios" },
          { name: "Zod (Schema validation)", value: "zod" },
          { name: "dotenv (Environment variables)", value: "dotenv" },
          { name: "bcrypt (Password hashing)", value: "bcrypt" },
          { name: "jsonwebtoken (JWT)", value: "jsonwebtoken" },
          { name: "cors (CORS middleware)", value: "cors" },
          { name: "helmet (Security middleware)", value: "helmet" },
          { name: "winston (Logging)", value: "winston" },
          { name: "nodemailer (Email sending)", value: "nodemailer" },
        ],
      },
      {
        type: "confirm",
        name: "wantsLinting",
        message: "🔍 Do you want to set up ESLint and Prettier?",
        default: true,
      },
      {
        type: "confirm",
        name: "wantsDocker",
        message: "🐳 Do you want to include Docker configuration?",
        default: false,
      },
      {
        type: "confirm",
        name: "wantsGitHubActions",
        message: "⚡ Do you want to set up GitHub Actions CI/CD?",
        default: false,
      },
    ]);

    // Add project name to config
    config.projectName = projectName!;

    console.log(
      chalk.green("\n✅ Configuration complete! Generating your project...\n")
    );

    // Generate the project
    await generateProject(config);

    console.log(
      chalk.green.bold(`\n🎉 Project "${projectName}" created successfully!\n`)
    );
    console.log(chalk.cyan("Next steps:"));
    console.log(chalk.white(`  cd ${projectName}`));

    if (config.packageManager === "npm") {
      console.log(chalk.white("  npm install"));
      console.log(chalk.white("  npm run dev"));
    } else if (config.packageManager === "yarn") {
      console.log(chalk.white("  yarn install"));
      console.log(chalk.white("  yarn dev"));
    } else {
      console.log(chalk.white("  pnpm install"));
      console.log(chalk.white("  pnpm dev"));
    }
  } catch (error) {
    console.error(chalk.red("❌ Error creating project:"), error);
    process.exit(1);
  }
}
