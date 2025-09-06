import { Router } from 'express';

import { getGithubStats, getGitHubRepos } from '../../controllers/apis/github.controller.js';
import { verifyJwt } from '../../middlewares/verifyJwt.js';

const githubRouter = Router();

githubRouter.use(verifyJwt);

githubRouter.get("/repos", getGitHubRepos);
githubRouter.get("/:projectName/github-stats", getGithubStats);

export default githubRouter;
