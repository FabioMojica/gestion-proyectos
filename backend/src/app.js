import express from 'express';
import morgan from 'morgan';
import cors from 'cors';
import path from 'path';

import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import operationalProjectRoutes from './routes/operationalProject.routes.js';
import strategicPlanRoutes from './routes/strategicPlan.routes.js';
import githubRouter from './routes/apis/github.routes.js';
import facebookRouter from './routes/apis/facebook.routes.js';
import instagramRouter from './routes/apis/instagram.routes.js';

import dotenv from 'dotenv';
import projectIntegrationRouter from './routes/apis/projectIntegrations.routes.js';
import twitterRouter from './routes/apis/twitter.routes.js';


dotenv.config();

const app = express();

app.use(express.json());
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}
app.use(cors());


app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/auth-users', userRoutes);
app.use('/api/operational-projects', operationalProjectRoutes);
app.use('/api/strategic-plans', strategicPlanRoutes);
app.use('/api/apis/github', githubRouter);
app.use('/api/apis/facebook', facebookRouter);
app.use('/api/apis/instagram', instagramRouter);
app.use('/api/apis/twitter', twitterRouter);
app.use('/api/apis/project-integration', projectIntegrationRouter);

export default app;
