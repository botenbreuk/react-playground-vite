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

app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Server url: http://localhost:${port}/api`);
});

app.get('/api/status', (_, response) => {
  const status = {
    status: 'Running api'
  };

  response.send(status);
});
