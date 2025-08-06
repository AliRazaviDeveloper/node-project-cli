#!/usr/bin/env node

import { Command } from "commander";
import chalk from "chalk";
import { createProject } from "./commands/create";

const program = new Command();

program
  .name("create-node-app")
  .description(
    "CLI tool to create Node.js projects with TypeScript, databases, testing, and more"
  )
  .version("1.0.0");

program
  .command("create")
  .alias("c")
  .description("Create a new Node.js project")
  .argument("[project-name]", "Name of the project")
  .action(async (projectName?: string) => {
    console.log(chalk.blue.bold("🚀 Welcome to Node.js Project Creator!"));
    await createProject(projectName);
  });

// Default command when no subcommand is provided
program
  .argument("[project-name]", "Name of the project")
  .action(async (projectName?: string) => {
    console.log(chalk.blue.bold("🚀 Welcome to Node.js Project Creator!"));
    await createProject(projectName);
  });

program.parse();
