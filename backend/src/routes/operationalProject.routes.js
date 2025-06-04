import { Router } from 'express';
import { createOperationalProject, getAllOperationalProjects, assignProjectResponsibles} from '../controllers/operationalProjects.controller.js';
import { upload } from '../middlewares/uploads.js';

const operationalProjectRoutes = Router();

operationalProjectRoutes.post('/create', upload.single('file'), createOperationalProject);
operationalProjectRoutes.get('/', getAllOperationalProjects);
operationalProjectRoutes.post('/assign-responsible', upload.single('file'), assignProjectResponsibles);


export default operationalProjectRoutes;
 