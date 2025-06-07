import { Router } from 'express';
import { createUser, getCoordinators, getUserByEmail, updateUser, getAllUsers } from '../controllers/users.controller.js';
import { upload } from '../middlewares/uploads.js';

const userRoutes = Router();

userRoutes.post('/', upload.single('file'), createUser);
userRoutes.get('/coordinators', getCoordinators);
userRoutes.get('/users', getAllUsers);
userRoutes.get('/users/:email', getUserByEmail);
userRoutes.patch('/users/:email', upload.single('file'), updateUser);

export default userRoutes;
 