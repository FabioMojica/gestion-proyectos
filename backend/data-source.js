// src/data-source.js
import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { User } from './src/entities/User.js';
import { StrategicPlan } from './src/entities/StrategicPlan.js';
import { Objective } from './src/entities/Objetive.js';
import { Indicator } from './src/entities/Indicator.js';
import { Program } from './src/entities/Program.js';
import { OperationalProject } from './src/entities/OperationalProject.js';
import { OperationalRow } from './src/entities/OperationalRow.js';
import { ProjectResponsible } from './src/entities/ProjectResponsible.js';
import { ProjectIntegration } from './src/entities/ProjectIntegration.js';


export const AppDataSource = new DataSource({
  type: 'postgres',
  host: 'localhost',
  port: 5432,
  username: 'postgres',
  password: 'postgres',
  database: 'labtecnosocial_db',

  synchronize: true,
  logging: false,
  entities: [
    User,
    StrategicPlan,
    Objective,
    Indicator,
    Program,
    OperationalProject,
    OperationalRow,
    ProjectResponsible,
    ProjectIntegration
  ],
});
