import { Router } from 'express';
import { createUser, getCoordinators, getUserByEmail, updateUser, getAllUsers, deleteUserByEmail } from '../controllers/users.controller.js';
import { upload } from '../middlewares/uploads.js';
import { verifyJwt } from '../middlewares/verifyJwt.js';
import { uploadSingleFile } from '../utils/uploadSingleFiles.js';
import { authorizeRole } from '../middlewares/authorizedRole.js';

const userRoutes = Router();

userRoutes.use(verifyJwt);

userRoutes.post('/', uploadSingleFile, authorizeRole(["admin"]),createUser);
userRoutes.get('/coordinators',getCoordinators);
userRoutes.get('/users', authorizeRole(["admin", "coordinator"]),getAllUsers);
userRoutes.get('/users/:email', getUserByEmail);
userRoutes.patch('/users/:email', upload.single('file'), updateUser);
userRoutes.delete('/users/:email', deleteUserByEmail);

export default userRoutes;
 