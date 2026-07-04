import { app } from './server';
import { env } from './config/env';

const port = env.PORT || 3000;

app.listen(port, () => {
  console.log(`Backend running on port ${port}`);
});
