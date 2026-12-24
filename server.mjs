// The browser can't keep a secret, so this small server signs people in and serves the built site.
import express from 'express';
import { addSignIn } from './sign-in.mjs';

const DEFAULT_PORT = 3000;
const UNAUTHORIZED = 401;

const app = express();
addSignIn(app);

app.get('/api/me', (req, res) => {
  if (!req.session.user) return res.sendStatus(UNAUTHORIZED);
  res.json(req.session.user);
});

app.use(express.static('dist'));

app.listen(Number(process.env.PORT) || DEFAULT_PORT);
