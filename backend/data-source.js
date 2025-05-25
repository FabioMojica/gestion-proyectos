import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { StrategicPlan } from './src/entities/StrategicPlan.js';
import { Mission } from './src/entities/Mission.js';
import { Objective } from './src/entities/Objetive.js';
import { Indicator } from './src/entities/Indicator.js';
import { Program } from './src/entities/Program.js';
import { Project } from './src/entities/Project.js';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: 'localhost',  
  port: 5432,          
  username: 'postgres', 
  password: 'postgres', 
  database: 'labtecnosocial_db', 
  synchronize: true,   // Configurar como `true` para sincronizar las entidades con la base de datos (útil en desarrollo)
  logging: false,
  entities: [
    StrategicPlan,
    Mission,
    Objective,
    Indicator,
    Program,
    Project,
  ],
  migrations: [],
  subscribers: [],
});
