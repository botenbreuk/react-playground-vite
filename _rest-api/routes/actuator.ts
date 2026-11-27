import express from 'express';
import pjson from '../package.json' with { type: 'json' };

const router = express.Router();

// middleware that is specific to this router
router.use((_req, _res, next) => {
  // eslint-disable-next-line no-console
  console.log('Time: ', Date.now());
  next();
});

// define the home page route
router.get('/info', (_req, res) => {
  res.send({ version: pjson.version });
});

export const actuatorRoute = router;
