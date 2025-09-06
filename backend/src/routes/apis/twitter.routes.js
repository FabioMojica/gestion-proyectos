import { Router } from 'express';

import { getTwitterUser } from '../../controllers/apis/twitter.controller.js';

const twitterRouter = Router();

twitterRouter.get("/pages", getTwitterUser);

export default twitterRouter;
