# CLI Demo

## How to Use the Node.js Project CLI

### 1. Basic Usage

```bash
# Create a new project interactively
create-node-app

# Or specify a project name
create-node-app my-awesome-project

# Use the create command explicitly
create-node-app create my-project
```

### 2. Interactive Prompts

When you run the CLI, you'll be asked about:

#### Language Selection

```
🔧 Which language do you want to use?
❯ TypeScript
  JavaScript
```

#### Database Configuration

```
🗄️  Which databases do you want to configure? (Select multiple)
❯◯ MongoDB
 ◯ PostgreSQL
 ◯ MySQL
 ◯ SQLite
 ◯ Redis
 ◯ None
```

#### Testing Framework

```
🧪 Do you want to set up testing? (Y/n)

🔬 Which testing framework?
❯ Jest
  Vitest
  Mocha + Chai
```

#### Package Manager

```
📦 Which package manager do you prefer?
❯ npm
  yarn
  pnpm
```

#### Popular Packages

```
🌟 Which popular packages would you like to include?
❯◯ Express.js (Web framework)
 ◯ Fastify (Fast web framework)
 ◯ Lodash (Utility library)
 ◯ Axios (HTTP client)
 ◯ Zod (Schema validation)
 ◯ dotenv (Environment variables)
 ◯ bcrypt (Password hashing)
 ◯ jsonwebtoken (JWT)
 ◯ cors (CORS middleware)
 ◯ helmet (Security middleware)
 ◯ winston (Logging)
 ◯ nodemailer (Email sending)
```

#### Additional Options

```
🔍 Do you want to set up ESLint and Prettier? (Y/n)
🐳 Do you want to include Docker configuration? (y/N)
⚡ Do you want to set up GitHub Actions CI/CD? (y/N)
```

### 3. Generated Project

After configuration, the CLI will:

1. ✅ Create project directory
2. ✅ Generate package.json with selected dependencies
3. ✅ Set up TypeScript/JavaScript configuration
4. ✅ Configure selected databases
5. ✅ Set up testing framework
6. ✅ Generate popular package configurations
7. ✅ Set up linting (if selected)
8. ✅ Create Docker files (if selected)
9. ✅ Generate GitHub Actions (if selected)
10. ✅ Create project structure
11. ✅ Install dependencies
12. ✅ Initialize Git repository

### 4. Sample Output

```
🚀 Welcome to Node.js Project Creator!

📋 Let's configure your project "my-awesome-project"

🔧 Which language do you want to use? TypeScript
🗄️  Which databases do you want to configure? MongoDB, Redis
🧪 Do you want to set up testing? Yes
🔬 Which testing framework? Jest
📦 Which package manager do you prefer? npm
🌟 Which popular packages would you like to include? Express.js, dotenv, bcrypt, jsonwebtoken
🔍 Do you want to set up ESLint and Prettier? Yes
🐳 Do you want to include Docker configuration? Yes
⚡ Do you want to set up GitHub Actions CI/CD? Yes

✅ Configuration complete! Generating your project...

✅ Project directory created
✅ package.json generated
✅ TypeScript configuration generated
✅ Database configurations generated
✅ Testing configuration generated
✅ Package configurations generated
✅ Linting configuration generated
✅ Docker configuration generated
✅ GitHub Actions workflow generated
✅ Project structure generated
✅ Dependencies installed with npm
✅ Git repository initialized

🎉 Project "my-awesome-project" created successfully!

Next steps:
  cd my-awesome-project
  npm install
  npm run dev
```

### 5. Development Commands

After project creation:

```bash
cd my-awesome-project

# Start development server
npm run dev

# Build for production (TypeScript projects)
npm run build

# Run tests
npm run test
npm run test:watch
npm run test:coverage

# Code quality
npm run lint
npm run lint:fix
npm run format

# Docker
docker build -t my-app .
docker-compose up
```

### 6. Project Structure Example

```
my-awesome-project/
├── src/
│   ├── index.ts                 # Main entry point
│   ├── app.ts                   # Express app configuration
│   ├── config/
│   │   ├── database.ts          # MongoDB connection
│   │   ├── redis.ts             # Redis connection
│   │   └── env.ts               # Environment variables
│   ├── models/
│   │   └── User.ts              # MongoDB User model
│   ├── utils/
│   │   ├── password.ts          # bcrypt utilities
│   │   └── jwt.ts               # JWT utilities
│   └── middleware/
│       └── auth.ts              # Authentication middleware
├── tests/
│   ├── example.test.ts          # Sample tests
│   └── setup.ts                 # Test setup
├── .github/workflows/
│   └── ci.yml                   # GitHub Actions
├── Dockerfile                   # Docker configuration
├── docker-compose.yml           # Docker Compose
├── package.json                 # Dependencies & scripts
├── tsconfig.json                # TypeScript config
├── jest.config.js               # Jest configuration
├── .eslintrc.json               # ESLint rules
├── .prettierrc                  # Prettier config
├── .env.example                 # Environment template
└── README.md                    # Project documentation
```

This CLI provides a complete, production-ready Node.js project setup with best practices and popular tools configured out of the box!
