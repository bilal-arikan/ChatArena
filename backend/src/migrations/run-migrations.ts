import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { Init001 } from './001-init';
import { User } from '../entities/user.entity';
import { Session } from '../entities/session.entity';

config();

const dataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASS || 'postgres',
  database: process.env.DB_NAME || 'chatarena',
  entities: [User, Session],
  migrations: [Init001]
});

dataSource
  .initialize()
  .then(async () => {
    await dataSource.runMigrations();
    await dataSource.destroy();
    console.log('Migrasyon tamamlandı');
  })
  .catch(async (err) => {
    console.error('Migrasyon hatası', err);
    await dataSource.destroy();
  });
