import { Router } from 'express';
import {
  createStrategicPlan,
  getAllStrategicPlans,
  getStrategicPlanByYear,
  updateStrategicPlan,
  deleteStrategicPlanByYear,
  deleteStrategicPlan,
  createObjective,
  getObjectives,
  updateObjective,
  deleteObjective,
  createIndicator,
  getIndicators,
  updateIndicator,
  deleteIndicator,
  createProgram,
  getPrograms,
  updateProgram,
  deleteProgram,
} from '../controllers/strategicPlan.controller.js';
import { verifyJwt } from '../middlewares/verifyJwt.js';

const strategicPlanRoutes = Router();

strategicPlanRoutes.use(verifyJwt);

// Strategic Plan routes
strategicPlanRoutes.get('/', getAllStrategicPlans);
strategicPlanRoutes.get('/:year', getStrategicPlanByYear);
strategicPlanRoutes.post('/:year', createStrategicPlan);
strategicPlanRoutes.patch('/:year', updateStrategicPlan);
strategicPlanRoutes.delete('/:year', deleteStrategicPlanByYear);
 
// strategicPlanRoutes.get('/', getAllStrategicPlans);
// strategicPlanRoutes.get('/:year', getStrategicPlanByYear);
// strategicPlanRoutes.delete('/:id', deleteStrategicPlan);

// // Objective routes
// strategicPlanRoutes.post('/objectives', createObjective);
// strategicPlanRoutes.get('/objectives', getObjectives);
// strategicPlanRoutes.patch('/objectives/:id', updateObjective);
// strategicPlanRoutes.delete('/objectives/:id', deleteObjective);

// // Indicator routes
// strategicPlanRoutes.post('/indicators', createIndicator);
// strategicPlanRoutes.get('/indicators', getIndicators);
// strategicPlanRoutes.patch('/indicators/:id', updateIndicator);
// strategicPlanRoutes.delete('/indicators/:id', deleteIndicator);

// // Program routes
// strategicPlanRoutes.post('/programs', createProgram);
// strategicPlanRoutes.get('/programs', getPrograms);
// strategicPlanRoutes.patch('/programs/:id', updateProgram);
// strategicPlanRoutes.delete('/programs/:id', deleteProgram);

export default strategicPlanRoutes;
