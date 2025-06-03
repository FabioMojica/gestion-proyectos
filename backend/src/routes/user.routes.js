import { Router } from 'express';
import { createUser, getCoordinatorByEmail, getCoordinators, updateCoordinator } from '../controllers/users.controller.js';
import { upload } from '../middlewares/uploads.js';

const userRoutes = Router();

userRoutes.post('/', upload.single('file'), createUser);
userRoutes.get('/coordinators', getCoordinators);
userRoutes.get('/coordinators/:email', getCoordinatorByEmail);
userRoutes.patch('/coordinators/:email', upload.single('file'), updateCoordinator);

export default userRoutes;
