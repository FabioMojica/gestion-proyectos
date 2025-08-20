import express from 'express';
import morgan from 'morgan';
import cors from 'cors';
import { AppDataSource } from '../data-source.js';
import path from 'path';

import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import operationalProjectRoutes from './routes/operationalProject.routes.js';
import strategicPlanRoutes from './routes/strategicPlan.routes.js';
import githubRouter from './routes/apis/githubRoutes.js';
import dotenv from 'dotenv';
import facebookRouter from './routes/apis/facebookRoutes.js';
import projectIntegrationRouter from './routes/apis/projectIntegrationRoutes.js';

dotenv.config();

const app = express();

app.use(express.json());
app.use(morgan('dev'));
app.use(cors());


app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/auth-users', userRoutes);
app.use('/api/operational-projects', operationalProjectRoutes);
app.use('/api/strategic-plans', strategicPlanRoutes);
app.use('/api/apis/github', githubRouter);
app.use('/api/apis/facebook', facebookRouter);
app.use('/api/apis/project-integration', projectIntegrationRouter);

AppDataSource.initialize()
  .then(() => {
    console.log('Conectado a la base de datos PostgreSQL');

    app.listen(5000, () => {
      console.log('Servidor Express escuchando en el puerto 5000');
    });
  })
  .catch((error) => {
    console.error('Error al conectar con la base de datos', error);
});

export default app;
