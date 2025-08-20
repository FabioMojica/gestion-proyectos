import { Router } from 'express';

import { getProjects, getGithubStats } from '../../controllers/apis/github.controller.js';

const githubRouter = Router();

githubRouter.get("/repos", getProjects);
githubRouter.get("/:projectName/github-stats", getGithubStats);

export default githubRouter;
