import { Router } from 'express';
import { createUser, getCoordinators, getUserByEmail, updateCoordinator } from '../controllers/users.controller.js';
import { upload } from '../middlewares/uploads.js';

const userRoutes = Router();

userRoutes.post('/', upload.single('file'), createUser);
userRoutes.get('/coordinators', getCoordinators);
userRoutes.get('/users/:email', getUserByEmail);
userRoutes.patch('/users/:email', upload.single('file'), updateCoordinator);

export default userRoutes;
 