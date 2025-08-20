import { Router } from 'express';

import { getPages } from '../../controllers/apis/facebook.controller.js';

const facebookRouter = Router();

facebookRouter.get("/pages", getPages);

export default facebookRouter;
