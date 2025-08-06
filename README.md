# Node.js Project CLI

A powerful CLI tool similar to Vite that helps you scaffold Node.js projects with various configurations and popular packages.

## Features

🚀 **Quick Setup**: Create Node.js projects with a single command  
📝 **TypeScript/JavaScript**: Choose between TypeScript or JavaScript  
🗄️ **Database Support**: MongoDB, PostgreSQL, MySQL, SQLite, Redis  
🧪 **Testing Frameworks**: Jest, Vitest, Mocha + Chai  
📦 **Package Managers**: npm, yarn, pnpm  
⭐ **Popular Packages**: Express, Fastify, Axios, Zod, and more  
🔍 **Code Quality**: ESLint + Prettier setup  
🐳 **Docker Ready**: Docker configuration included  
⚡ **CI/CD**: GitHub Actions workflow

## Installation

```bash
# Install globally
npm install -g node-project-cli

# Or use npx
npx node-project-cli
```

## Usage

```bash
# Create a new project interactively
create-node-app

# Or specify a project name
create-node-app my-awesome-project

# Use the create command explicitly
create-node-app create my-project
```

## Interactive Configuration

The CLI will guide you through the following options:

### 1. Language Selection

- TypeScript (recommended)
- JavaScript

### 2. Database Configuration

Choose from multiple databases (can select multiple):

- **MongoDB** with Mongoose
- **PostgreSQL** with Knex.js
- **MySQL** with Knex.js
- **SQLite** with Knex.js
- **Redis** for caching
- **None** for no database

### 3. Testing Setup

- **Jest** - Popular testing framework
- **Vitest** - Fast Vite-native test runner
- **Mocha + Chai** - Flexible testing combo

### 4. Package Manager

- **npm** - Default Node.js package manager
- **yarn** - Fast, reliable, and secure
- **pnpm** - Fast, disk space efficient

### 5. Popular Packages

Select from commonly used packages:

- **Express.js** - Web framework
- **Fastify** - Fast web framework
- **Lodash** - Utility library
- **Axios** - HTTP client
- **Zod** - Schema validation
- **dotenv** - Environment variables
- **bcrypt** - Password hashing
- **jsonwebtoken** - JWT tokens
- **cors** - CORS middleware
- **helmet** - Security middleware
- **winston** - Logging
- **nodemailer** - Email sending

### 6. Additional Features

- **ESLint + Prettier** - Code formatting and linting
- **Docker** - Containerization setup
- **GitHub Actions** - CI/CD pipeline

## Generated Project Structure

```
my-project/
├── src/
│   ├── index.ts/js          # Main entry point
│   ├── app.ts/js            # Express/Fastify app (if selected)
│   ├── config/              # Configuration files
│   │   ├── database.ts/js   # Database connection
│   │   ├── env.ts/js        # Environment variables
│   │   └── redis.ts/js      # Redis connection (if selected)
│   ├── models/              # Database models
│   ├── utils/               # Utility functions
│   ├── middleware/          # Express middleware
│   └── schemas/             # Zod schemas (if selected)
├── tests/                   # Test files
├── migrations/              # Database migrations (if using SQL)
├── .github/workflows/       # GitHub Actions (if selected)
├── Dockerfile               # Docker configuration (if selected)
├── docker-compose.yml       # Docker Compose (if selected)
├── package.json             # Project dependencies and scripts
├── tsconfig.json            # TypeScript configuration (if TS)
├── jest.config.js           # Jest configuration (if selected)
├── .eslintrc.json           # ESLint configuration (if selected)
├── .prettierrc              # Prettier configuration (if selected)
├── .env.example             # Environment variables template
└── README.md                # Project documentation
```

## Example Generated Scripts

```json
{
  "scripts": {
    "start": "node dist/index.js",
    "dev": "ts-node src/index.ts",
    "build": "tsc",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "lint": "eslint src/**/*.{js,ts}",
    "lint:fix": "eslint src/**/*.{js,ts} --fix",
    "format": "prettier --write src/**/*.{js,ts,json}"
  }
}
```

## Development

To contribute to this CLI tool:

```bash
# Clone the repository
git clone <repository-url>
cd node-project-cli

# Install dependencies
npm install

# Build the project
npm run build

# Link for local testing
npm link

# Test the CLI
create-node-app test-project
```

## Requirements

- Node.js >= 16
- npm/yarn/pnpm

## License

MIT License

## Features in Detail

### Database Configurations

#### MongoDB

- Mongoose ODM setup
- Connection configuration
- Sample User model
- Environment variables

#### PostgreSQL/MySQL

- Knex.js query builder
- Migration setup
- Connection pooling
- Sample migration files

#### SQLite

- Lightweight database option
- Knex.js integration
- Local file storage

#### Redis

- Caching service setup
- Connection configuration
- Cache utility functions

### Testing Frameworks

#### Jest

- TypeScript support with ts-jest
- Supertest for API testing
- Coverage reporting
- Watch mode

#### Vitest

- Fast Vite-native testing
- TypeScript support
- Coverage with V8
- Hot reload

#### Mocha + Chai

- Flexible testing setup
- Assertion library
- TypeScript support
- Custom reporters

### Popular Packages Integration

Each selected package comes with:

- Proper configuration files
- Example usage
- TypeScript types (when applicable)
- Best practice implementations

## Roadmap

- [ ] Add more database options (Prisma, TypeORM)
- [ ] GraphQL setup option
- [ ] More testing frameworks
- [ ] Additional popular packages
- [ ] Custom templates
- [ ] Plugin system

## Contributing

Contributions are welcome! Please read the contributing guidelines before submitting PRs.

## Support

If you encounter any issues or have questions, please open an issue on GitHub.
