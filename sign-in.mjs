// Sign in with Keycloak, for an Express app: addSignIn(app), then requireSignIn on a route.
import { promisify } from 'node:util';
import session from 'express-session';
import * as oidc from 'openid-client';

const { APP_URL, KEYCLOAK_ISSUER_URL, KEYCLOAK_CLIENT_ID, KEYCLOAK_CLIENT_SECRET, SESSION_SECRET } = process.env;
const CALLBACK_URL = `${APP_URL}/auth/callback`;
// A working day: a longer one would outlast a closed account.
const SESSION_MS = 8 * 60 * 60 * 1000;

const keycloak = await oidc.discovery(
  new URL(KEYCLOAK_ISSUER_URL),
  KEYCLOAK_CLIENT_ID,
  KEYCLOAK_CLIENT_SECRET,
  oidc.ClientSecretBasic(KEYCLOAK_CLIENT_SECRET),
);

export function addSignIn(app) {
  // HTTPS ends at the proxy in front of the app; without this, no cookie is set.
  app.set('trust proxy', 1);
  // Sessions are in memory here: add a store (connect-pg-simple, connect-redis) to keep them over a restart.
  app.use(session({
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, secure: true, sameSite: 'lax', maxAge: SESSION_MS },
  }));
  app.get('/auth/login', login);
  app.get('/auth/callback', callback);
  app.post('/auth/logout', logout);
}

/** Put this in front of every page that needs someone signed in. */
export function requireSignIn(req, res, next) {
  if (req.session.user) return next();
  req.session.wanted = req.originalUrl;
  res.redirect('/auth/login');
}

async function login(req, res) {
  const codeVerifier = oidc.randomPKCECodeVerifier();
  const state = oidc.randomState();
  req.session.signIn = { codeVerifier, state };
  res.redirect(oidc.buildAuthorizationUrl(keycloak, {
    redirect_uri: CALLBACK_URL,
    scope: 'openid email profile',
    code_challenge: await oidc.calculatePKCECodeChallenge(codeVerifier),
    code_challenge_method: 'S256',
    state,
  }).href);
}

async function callback(req, res) {
  const { signIn, wanted = '/' } = req.session;
  // They pressed No on the consent page, or came here without signing in.
  if (!signIn || req.query.error === 'access_denied') return res.redirect('/');

  const tokens = await oidc.authorizationCodeGrant(keycloak, new URL(req.originalUrl, APP_URL), {
    pkceCodeVerifier: signIn.codeVerifier,
    expectedState: signIn.state,
  });
  const claims = tokens.claims();

  // A new session ID, so one from before the sign-in is worth nothing.
  await promisify(req.session.regenerate).call(req.session);
  // Key your own users by `sub`: names and emails change.
  req.session.user = {
    sub: claims.sub,
    name: claims.name,
    email: claims.email,
    roles: claims.realm_access?.roles ?? [],
  };
  req.session.idToken = tokens.id_token;
  res.redirect(`${APP_URL}${wanted}`);
}

async function logout(req, res) {
  const { idToken } = req.session;
  await promisify(req.session.destroy).call(req.session);
  if (!idToken) return res.redirect('/');
  // Signs out of Keycloak too, or the next person at this computer is let in.
  res.redirect(oidc.buildEndSessionUrl(keycloak, {
    id_token_hint: idToken,
    post_logout_redirect_uri: `${APP_URL}/`,
  }).href);
}
