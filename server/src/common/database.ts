import { createConnection } from 'mysql2/promise';
import { DataSourceOptions } from 'typeorm';
import { Task } from '../entities/task.entity';
import { User } from '../entities/user.entity';
import { InitSchema1700000000000 } from '../migrations/1700000000000-InitSchema';

export function dbOptions(env: NodeJS.ProcessEnv = process.env): DataSourceOptions {
  return {
    type: 'mysql',
    host: env.DB_HOST ?? '127.0.0.1',
    port: Number(env.DB_PORT ?? 3306),
    username: env.DB_USER ?? 'root',
    password: env.DB_PASSWORD ?? '',
    database: env.DB_NAME ?? 'atlas_db',
    entities: [User, Task],
    migrations: [InitSchema1700000000000],
    migrationsRun: true, // schema is created by the migration on startup
    synchronize: false,
    timezone: 'Z',
  };
}

/** Creates the database if it does not exist yet (so no manual phpMyAdmin step is needed). */
export async function ensureDatabase(env: NodeJS.ProcessEnv = process.env) {
  const conn = await createConnection({
    host: env.DB_HOST ?? '127.0.0.1',
    port: Number(env.DB_PORT ?? 3306),
    user: env.DB_USER ?? 'root',
    password: env.DB_PASSWORD ?? '',
  });
  const name = (env.DB_NAME ?? 'atlas_db').replace(/[^a-zA-Z0-9_]/g, '');
  await conn.query(`CREATE DATABASE IF NOT EXISTS \`${name}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci`);
  await conn.end();
}
