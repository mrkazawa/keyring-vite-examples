# Sign in with Keycloak in Vite + React

| File | |
|---|---|
| `server.mjs` | copy it as it is |
| `sign-in.mjs` | copy it as it is |
| `src/user.ts` | copy it as it is |
| `src/main.tsx` | has parts to add to yours |

## On Shipyard

1. Press **Use this template** on GitHub: it makes a repository of your own.
2. On Shipyard, make a project from it with the framework **Vite + React**. It works once it has its settings, in step 5.
3. Give your teacher the callback address `https://<the project's address>/auth/callback`. They add the app in keyring.
4. Once it is approved, they press **Show the secret** and **Copy all as .env**, and send you what they copied.
5. Paste it into the project's **Variables** and save. `APP_URL` is Shipyard's to set.
6. Deploy again.

## Anywhere else

1. Put an HTTPS proxy in front that sends `X-Forwarded-Proto` to port 3000.
2. A teacher adds the app in keyring, with the callback address `https://<its address>/auth/callback`.
3. Install:

```bash
npm ci
```

4. Save what **Copy all as .env** gives as `.env`, and start it:

```bash
npm run build && node --env-file=.env server.mjs
```

---

Made from keyring's own repository, which tests it: a change made here is overwritten, one in your copy is yours.
