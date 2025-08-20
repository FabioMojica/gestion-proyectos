import { Router } from 'express';
import { updateProjectIntegrations } from '../../controllers/apis/projectIntegrationsController.js';

const projectIntegrationRouter = Router();

projectIntegrationRouter.put(
  '/:projectId/integrations',
  updateProjectIntegrations
);

export default projectIntegrationRouter;
