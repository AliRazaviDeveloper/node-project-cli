import { DatabaseConfig } from "../types";

export const databaseConfigs: { [key: string]: DatabaseConfig } = {
  mongodb: {
    name: "MongoDB",
    packages: ["mongodb", "mongoose"],
    devPackages: ["@types/mongodb"],
    configFiles: {
      "src/config/database.ts": `import mongoose from 'mongoose';

const connectDB = async (): Promise<void> => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI as string);
    console.log(\`MongoDB Connected: \${conn.connection.host}\`);
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

export default connectDB;`,
      "src/models/User.ts": `import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  createdAt: Date;
}

const UserSchema: Schema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model<IUser>('User', UserSchema);`,
    },
    envVars: {
      MONGODB_URI: "mongodb://localhost:27017/your-database-name",
    },
  },

  postgresql: {
    name: "PostgreSQL",
    packages: ["pg", "knex"],
    devPackages: ["@types/pg"],
    configFiles: {
      "src/config/database.ts": `import knex from 'knex';

const db = knex({
  client: 'postgresql',
  connection: {
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
  },
  pool: {
    min: 2,
    max: 10
  },
  migrations: {
    tableName: 'knex_migrations'
  }
});

export default db;`,
      "knexfile.js": `module.exports = {
  development: {
    client: 'postgresql',
    connection: {
      database: 'your_db_name',
      user: 'your_username',
      password: 'your_password'
    },
    pool: {
      min: 2,
      max: 10
    },
    migrations: {
      tableName: 'knex_migrations'
    }
  },

  production: {
    client: 'postgresql',
    connection: process.env.DATABASE_URL,
    pool: {
      min: 2,
      max: 10
    },
    migrations: {
      tableName: 'knex_migrations'
    }
  }
};`,
      "migrations/20231201000000_create_users_table.js": `exports.up = function(knex) {
  return knex.schema.createTable('users', function(table) {
    table.increments('id').primary();
    table.string('name').notNullable();
    table.string('email').notNullable().unique();
    table.timestamps(true, true);
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('users');
};`,
    },
    envVars: {
      DATABASE_URL:
        "postgresql://username:password@localhost:5432/database_name",
    },
  },

  mysql: {
    name: "MySQL",
    packages: ["mysql2", "knex"],
    devPackages: ["@types/mysql"],
    configFiles: {
      "src/config/database.ts": `import knex from 'knex';

const db = knex({
  client: 'mysql2',
  connection: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306'),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'your_database'
  },
  pool: {
    min: 2,
    max: 10
  }
});

export default db;`,
      "knexfile.js": `module.exports = {
  development: {
    client: 'mysql2',
    connection: {
      host: 'localhost',
      user: 'root',
      password: 'password',
      database: 'your_database'
    },
    pool: {
      min: 2,
      max: 10
    },
    migrations: {
      tableName: 'knex_migrations'
    }
  },

  production: {
    client: 'mysql2',
    connection: {
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME
    },
    pool: {
      min: 2,
      max: 10
    },
    migrations: {
      tableName: 'knex_migrations'
    }
  }
};`,
    },
    envVars: {
      DB_HOST: "localhost",
      DB_PORT: "3306",
      DB_USER: "root",
      DB_PASSWORD: "your_password",
      DB_NAME: "your_database",
    },
  },

  sqlite: {
    name: "SQLite",
    packages: ["sqlite3", "knex"],
    devPackages: ["@types/sqlite3"],
    configFiles: {
      "src/config/database.ts": `import knex from 'knex';
import path from 'path';

const db = knex({
  client: 'sqlite3',
  connection: {
    filename: path.join(__dirname, '../../database.sqlite')
  },
  useNullAsDefault: true,
  pool: {
    min: 1,
    max: 1
  }
});

export default db;`,
      "knexfile.js": `const path = require('path');

module.exports = {
  development: {
    client: 'sqlite3',
    connection: {
      filename: path.join(__dirname, 'database.sqlite')
    },
    useNullAsDefault: true,
    migrations: {
      tableName: 'knex_migrations'
    }
  },

  production: {
    client: 'sqlite3',
    connection: {
      filename: path.join(__dirname, 'database.sqlite')
    },
    useNullAsDefault: true,
    migrations: {
      tableName: 'knex_migrations'
    }
  }
};`,
    },
    envVars: {},
  },

  redis: {
    name: "Redis",
    packages: ["redis"],
    devPackages: ["@types/redis"],
    configFiles: {
      "src/config/redis.ts": `import { createClient } from 'redis';

const redisClient = createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379'
});

redisClient.on('error', (err) => {
  console.error('Redis Client Error:', err);
});

redisClient.on('connect', () => {
  console.log('Connected to Redis');
});

export const connectRedis = async (): Promise<void> => {
  await redisClient.connect();
};

export default redisClient;`,
      "src/utils/cache.ts": `import redisClient from '../config/redis';

export class CacheService {
  static async get(key: string): Promise<string | null> {
    try {
      return await redisClient.get(key);
    } catch (error) {
      console.error('Cache get error:', error);
      return null;
    }
  }

  static async set(key: string, value: string, ttl: number = 3600): Promise<void> {
    try {
      await redisClient.setEx(key, ttl, value);
    } catch (error) {
      console.error('Cache set error:', error);
    }
  }

  static async del(key: string): Promise<void> {
    try {
      await redisClient.del(key);
    } catch (error) {
      console.error('Cache delete error:', error);
    }
  }
}`,
    },
    envVars: {
      REDIS_URL: "redis://localhost:6379",
    },
  },
};
