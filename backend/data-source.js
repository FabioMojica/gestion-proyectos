// src/data-source.js
import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { User } from './src/entities/User.js';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: 'localhost',
  port: 5432,
  username: 'postgres',
  password: 'postgres',
  database: 'labtecnosocial_db',

  synchronize: true,
  logging: false,
  entities: [User],
});
