import { PackageInfo } from "../types";

export const popularPackages: {
  [key: string]: PackageInfo & { description: string; config?: any };
} = {
  express: {
    name: "express",
    version: "^4.18.2",
    dev: false,
    types: "@types/express",
    description: "Fast, unopinionated, minimalist web framework",
    config: {
      dependencies: ["cors", "helmet"],
      files: {
        "src/app.ts": `import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';

const app: Application = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.get('/', (req, res) => {
  res.json({ message: 'Hello World!' });
});

app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

export default app;`,
        "src/server.ts": `import app from './app';

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(\`🚀 Server running on port \${PORT}\`);
});`,
      },
    },
  },

  fastify: {
    name: "fastify",
    version: "^4.24.3",
    dev: false,
    types: "@types/fastify",
    description: "Fast and low overhead web framework",
    config: {
      files: {
        "src/app.ts": `import fastify from 'fastify';

const server = fastify({
  logger: true
});

// Register plugins
server.register(require('@fastify/cors'), {
  origin: true
});

server.register(require('@fastify/helmet'));

// Routes
server.get('/', async (request, reply) => {
  return { message: 'Hello World!' };
});

server.get('/health', async (request, reply) => {
  return { status: 'OK', timestamp: new Date().toISOString() };
});

export default server;`,
        "src/server.ts": `import server from './app';

const start = async () => {
  try {
    const PORT = process.env.PORT || 3000;
    await server.listen({ port: Number(PORT), host: '0.0.0.0' });
    console.log(\`🚀 Server running on port \${PORT}\`);
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }
};

start();`,
      },
    },
  },

  lodash: {
    name: "lodash",
    version: "^4.17.21",
    dev: false,
    types: "@types/lodash",
    description: "Modern JavaScript utility library",
  },

  axios: {
    name: "axios",
    version: "^1.6.0",
    dev: false,
    description: "Promise based HTTP client",
    config: {
      files: {
        "src/utils/http.ts": `import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';

class HttpClient {
  private instance: AxiosInstance;

  constructor(baseURL?: string) {
    this.instance = axios.create({
      baseURL: baseURL || process.env.API_BASE_URL || 'http://localhost:3000',
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    // Request interceptor
    this.instance.interceptors.request.use(
      (config) => {
        console.log(\`Making \${config.method?.toUpperCase()} request to \${config.url}\`);
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.instance.interceptors.response.use(
      (response) => {
        return response;
      },
      (error) => {
        console.error('HTTP Error:', error.response?.data || error.message);
        return Promise.reject(error);
      }
    );
  }

  async get<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.instance.get(url, config);
    return response.data;
  }

  async post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.instance.post(url, data, config);
    return response.data;
  }

  async put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.instance.put(url, data, config);
    return response.data;
  }

  async delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.instance.delete(url, config);
    return response.data;
  }
}

export const httpClient = new HttpClient();
export default HttpClient;`,
      },
    },
  },

  zod: {
    name: "zod",
    version: "^3.22.4",
    dev: false,
    description: "TypeScript-first schema validation",
    config: {
      files: {
        "src/schemas/user.ts": `import { z } from 'zod';

export const CreateUserSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email format'),
  age: z.number().min(18, 'Must be at least 18 years old').optional(),
});

export const UpdateUserSchema = CreateUserSchema.partial();

export const UserParamsSchema = z.object({
  id: z.string().uuid('Invalid user ID format'),
});

export type CreateUserInput = z.infer<typeof CreateUserSchema>;
export type UpdateUserInput = z.infer<typeof UpdateUserSchema>;
export type UserParams = z.infer<typeof UserParamsSchema>;`,
        "src/middleware/validation.ts": `import { Request, Response, NextFunction } from 'express';
import { AnyZodObject, ZodError } from 'zod';

export const validate = (schema: AnyZodObject) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({
          error: 'Validation failed',
          details: error.errors.map(err => ({
            path: err.path.join('.'),
            message: err.message,
          })),
        });
      }
      next(error);
    }
  };
};`,
      },
    },
  },

  dotenv: {
    name: "dotenv",
    version: "^16.3.1",
    dev: false,
    description: "Load environment variables from .env file",
    config: {
      files: {
        ".env.example": `# Server Configuration
PORT=3000
NODE_ENV=development

# Database Configuration
DATABASE_URL=your_database_connection_string

# JWT Configuration
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=7d

# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_email_password`,
        "src/config/env.ts": `import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  databaseUrl: process.env.DATABASE_URL || '',
  jwtSecret: process.env.JWT_SECRET || 'fallback-secret',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  email: {
    host: process.env.EMAIL_HOST || '',
    port: parseInt(process.env.EMAIL_PORT || '587'),
    user: process.env.EMAIL_USER || '',
    pass: process.env.EMAIL_PASS || '',
  },
};

// Validate required environment variables
const requiredEnvVars = ['JWT_SECRET'];

for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    throw new Error(\`Missing required environment variable: \${envVar}\`);
  }
}`,
      },
    },
  },

  bcrypt: {
    name: "bcrypt",
    version: "^5.1.1",
    dev: false,
    types: "@types/bcrypt",
    description: "Library for hashing passwords",
    config: {
      files: {
        "src/utils/password.ts": `import bcrypt from 'bcrypt';

export class PasswordUtils {
  private static readonly SALT_ROUNDS = 12;

  static async hash(password: string): Promise<string> {
    return bcrypt.hash(password, this.SALT_ROUNDS);
  }

  static async compare(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  static validatePassword(password: string): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    }

    if (!/(?=.*[a-z])/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }

    if (!/(?=.*[A-Z])/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }

    if (!/(?=.*\\d)/.test(password)) {
      errors.push('Password must contain at least one number');
    }

    if (!/(?=.*[@$!%*?&])/.test(password)) {
      errors.push('Password must contain at least one special character');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}`,
      },
    },
  },

  jsonwebtoken: {
    name: "jsonwebtoken",
    version: "^9.0.2",
    dev: false,
    types: "@types/jsonwebtoken",
    description: "JSON Web Token implementation",
    config: {
      files: {
        "src/utils/jwt.ts": `import jwt from 'jsonwebtoken';
import { config } from '../config/env';

export interface JwtPayload {
  userId: string;
  email: string;
  role?: string;
}

export class JwtUtils {
  static generateToken(payload: JwtPayload): string {
    return jwt.sign(payload, config.jwtSecret, {
      expiresIn: config.jwtExpiresIn,
    });
  }

  static verifyToken(token: string): JwtPayload {
    try {
      return jwt.verify(token, config.jwtSecret) as JwtPayload;
    } catch (error) {
      throw new Error('Invalid or expired token');
    }
  }

  static generateRefreshToken(payload: JwtPayload): string {
    return jwt.sign(payload, config.jwtSecret, {
      expiresIn: '30d',
    });
  }
}`,
        "src/middleware/auth.ts": `import { Request, Response, NextFunction } from 'express';
import { JwtUtils, JwtPayload } from '../utils/jwt';

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

export const authenticateToken = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  try {
    const user = JwtUtils.verifyToken(token);
    req.user = user;
    next();
  } catch (error) {
    return res.status(403).json({ error: 'Invalid or expired token' });
  }
};

export const requireRole = (roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    if (req.user.role && roles.includes(req.user.role)) {
      next();
    } else {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
  };
};`,
      },
    },
  },

  cors: {
    name: "cors",
    version: "^2.8.5",
    dev: false,
    types: "@types/cors",
    description: "CORS middleware for Express",
  },

  helmet: {
    name: "helmet",
    version: "^7.1.0",
    dev: false,
    types: "@types/helmet",
    description: "Security middleware for Express",
  },

  winston: {
    name: "winston",
    version: "^3.11.0",
    dev: false,
    types: "@types/winston",
    description: "Multi-transport async logging library",
    config: {
      files: {
        "src/utils/logger.ts": `import winston from 'winston';
import { config } from '../config/env';

const logFormat = winston.format.combine(
  winston.format.timestamp(),
  winston.format.errors({ stack: true }),
  winston.format.json()
);

const logger = winston.createLogger({
  level: config.nodeEnv === 'production' ? 'info' : 'debug',
  format: logFormat,
  defaultMeta: { service: 'your-service-name' },
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
  ],
});

if (config.nodeEnv !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.simple()
    )
  }));
}

export default logger;`,
      },
    },
  },

  nodemailer: {
    name: "nodemailer",
    version: "^6.9.7",
    dev: false,
    types: "@types/nodemailer",
    description: "Send emails from Node.js",
    config: {
      files: {
        "src/utils/email.ts": `import nodemailer from 'nodemailer';
import { config } from '../config/env';

class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransporter({
      host: config.email.host,
      port: config.email.port,
      secure: config.email.port === 465,
      auth: {
        user: config.email.user,
        pass: config.email.pass,
      },
    });
  }

  async sendEmail(options: {
    to: string | string[];
    subject: string;
    text?: string;
    html?: string;
  }): Promise<void> {
    try {
      await this.transporter.sendMail({
        from: config.email.user,
        ...options,
      });
      console.log(\`Email sent successfully to \${options.to}\`);
    } catch (error) {
      console.error('Error sending email:', error);
      throw new Error('Failed to send email');
    }
  }

  async sendWelcomeEmail(to: string, name: string): Promise<void> {
    const html = \`
      <h1>Welcome, \${name}!</h1>
      <p>Thank you for joining our platform.</p>
      <p>If you have any questions, feel free to contact us.</p>
    \`;

    await this.sendEmail({
      to,
      subject: 'Welcome to our platform!',
      html,
    });
  }

  async sendPasswordResetEmail(to: string, resetToken: string): Promise<void> {
    const resetUrl = \`\${process.env.FRONTEND_URL}/reset-password?token=\${resetToken}\`;
    
    const html = \`
      <h1>Password Reset Request</h1>
      <p>You requested a password reset. Click the link below to reset your password:</p>
      <a href="\${resetUrl}">Reset Password</a>
      <p>This link will expire in 1 hour.</p>
      <p>If you didn't request this, please ignore this email.</p>
    \`;

    await this.sendEmail({
      to,
      subject: 'Password Reset Request',
      html,
    });
  }
}

export const emailService = new EmailService();
export default EmailService;`,
      },
    },
  },
};
