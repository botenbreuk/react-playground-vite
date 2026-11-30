/* eslint-disable no-console */
import express from 'express';
import { actuatorRoute } from '../routes/actuator';
import { pokemonRoute } from '../routes/pokemon';
import { userRoute } from '../routes/users';

const app = express();
const router = express.Router();

router.use('/pokemon', pokemonRoute);
router.use('/actuator', actuatorRoute);
router.use('/users', userRoute);

app.use('/api', router);
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

const port = 8080;

const server = app.listen(port, () => {
  console.log(`Server url: http://localhost:${port}/api`);
});

app.get('/api/status', (_, response) => {
  const status = {
    status: 'Running api'
  };

  response.send(status);
});

function shutdown(signal: string) {
  console.log(`${signal} received, shutting down`);
  server.close(() => process.exit(0));

  setTimeout(() => process.exit(1), 3000).unref(); // safety net if something hangs
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
