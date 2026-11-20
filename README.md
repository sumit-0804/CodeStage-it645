# CodeStage

CodeStage is a MERN coding-practice platform. Candidates browse and filter problems, run code against visible cases, and submit solutions for grading against visible and hidden cases. Profiles track activity and solved problems. The leaderboard ranks users by solved problems, and admins manage the problem bank.

- [Live application](https://code-stage.vercel.app/)
- [Original project and commit history](https://github.com/unadkat7/CodeStage)

## Team

| Member | GitHub |
| --- | --- |
| Sumit Goyal | [sumit-0804](https://github.com/sumit-0804) |
| Jay Unadkat | [unadkat7](https://github.com/unadkat7) |
| Kushal Thakkar | [KushalThakkar09](https://github.com/KushalThakkar09) |

## Local setup

Use Node.js 22.12+ and Docker with Compose. Run the following from the repository root in PowerShell. These commands create local configuration if the files are absent.

```powershell
if (!(Test-Path infra/judge0.conf)) {
  $config = Get-Content infra/judge0.conf.example -Raw
  foreach ($key in 'POSTGRES_PASSWORD', 'REDIS_PASSWORD', 'AUTHN_TOKEN') {
    $secret = node -p "require('node:crypto').randomBytes(24).toString('hex')"
    $config = $config -replace "(?m)^$key=\r?$", "$key=$secret"
  }
  Set-Content infra/judge0.conf $config -Encoding ascii
}
if (!(Test-Path backend/.env)) {
  $secret = node -p "require('node:crypto').randomBytes(32).toString('hex')"
  $token = ((Select-String '^AUTHN_TOKEN=' infra/judge0.conf).Line -replace '^AUTHN_TOKEN=', '')
  $config = (Get-Content backend/.env.example -Raw) -replace '(?m)^JWT_SECRET=\r?$', "JWT_SECRET=$secret"
  $config -replace '(?m)^JUDGE0_AUTH_TOKEN=\r?$', "JUDGE0_AUTH_TOKEN=$token" | Set-Content backend/.env -Encoding ascii
}
if (!(Test-Path frontend/.env)) { Copy-Item frontend/.env.example frontend/.env }
docker compose up -d --wait
docker compose -f infra/judge0.compose.yaml up -d --wait
npm ci --prefix backend
npm ci --prefix frontend
npm run seed --prefix backend
```

In separate terminals, run `npm start --prefix backend` and `npm run dev --prefix frontend`. Open [the local frontend](http://localhost:5173). The backend includes both the Express API and the BullMQ worker. `npm run seed --prefix backend` adds missing sample problems by title.

Judge0 CE 1.13.1 uses a Linux sandbox. If the direct Python execution check returns an internal error on Docker Desktop, use the [upstream Ubuntu 22.04 and cgroup setup](https://github.com/judge0/judge0/releases/tag/v1.13.1#deployment-procedure) in a Linux VM. Copy `infra/judge0.conf.example` to `infra/judge0.conf` there and fill in three random secrets. Run its Compose stack in the VM. Keep Judge0 bound to loopback and forward its port through SSH with `ssh -N -L 2358:127.0.0.1:2358 user@judge0-vm`. Copy that VM’s `AUTHN_TOKEN` value into the backend’s `JUDGE0_AUTH_TOKEN`.

## Environment variables

| File | Variables |
| --- | --- |
| `backend/.env` | `PORT`, `CLIENT_URL`, `MONGO_URI`, `REDIS_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `JUDGE0_API_URL`, `JUDGE0_AUTH_TOKEN` |
| `backend/.env` optional integrations | `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` for avatar uploads |
| `frontend/.env` | `VITE_API_BASE_URL` for API requests and `VITE_BACKEND_URL` for legacy avatar URLs |
| `infra/judge0.conf` | `POSTGRES_PASSWORD`, `REDIS_PASSWORD`, `AUTHN_TOKEN`, plus the service settings in the example |

## Project structure

| Path | Contents |
| --- | --- |
| `frontend/src/` | React pages, shared components, contexts, and Axios client |
| `backend/src/` | Express routes, controllers, middleware, Mongoose models, queue, worker, and seed data |
| `infra/` | Local Judge0 Compose and configuration template |
| `postman/` | Importable API test collection |

## API endpoints

CodeStage uses `http://localhost:5000/api` locally. Send `Authorization: Bearer <token>` for candidate and admin endpoints.

| Access | Method and path | Behavior |
| --- | --- | --- |
| Public | `GET /health` | API liveness |
| Public | `POST /auth/register`, `POST /auth/login` | Register or sign in and receive a JWT |
| Candidate | `GET /problems` | List with `search`, `difficulty`, `sortKey`, `sortDir`, `page`, and `limit` |
| Candidate | `GET /problems/potd`, `GET /problems/:id`, `GET /problems/:id/stats` | Daily problem, problem details, and acceptance stats |
| Candidate | `POST /submissions/run` | Run visible cases with `{problemId, code, language}` |
| Candidate | `POST /submissions` | Queue grading for all cases and return a pending submission ID |
| Candidate | `GET /submissions/:submissionId`, `GET /submissions/history/:problemId` | Read your result or history |
| Candidate | `GET /users/profile`, `PATCH /users/profile` | Read and partially update your profile. `PUT /users/profile` is also supported. |
| Candidate | `POST /users/upload-avatar` | Upload multipart `avatar` with Cloudinary configured |
| Candidate | `GET /leaderboard`, `GET /leaderboard/daily` | Current rankings |
| Admin | `POST /problems`, `PUT /problems/:id`, `DELETE /problems/:id` | Create, update, and delete problems |

## Postman

1. Import [the collection](postman/CodeStage.postman_collection.json) into the Postman desktop app.
2. Set `judge0Token` locally to the value of `AUTHN_TOKEN` in `infra/judge0.conf`. Leave the base URLs at their defaults for the local stack. Run **Judge0 preflight** to check `/languages` and execute a Python program.
3. Run **Candidate flow** in Collection Runner. It creates a fresh account, saves the JWT and IDs, and checks filtered reads, wrong answers, invalid input, authorization, and queue completion. The queue poll repeats automatically when run in Collection Runner.
4. For **Admin CRUD**, register a separate local test user and promote it in your local MongoDB. Set the Postman variables `adminEmail` and `adminPassword` locally, then run that folder.

```powershell
docker compose exec mongo mongosh codestage --quiet --eval 'db.users.updateOne({email: "admin@example.test"}, {$set: {role: "admin"}})'
```

Avatar uploads also support manual checks when Cloudinary is configured: send a small image in the multipart `avatar` field to `/users/upload-avatar` using a candidate token. The API returns `400` for missing input or `401` for missing authentication where applicable.

Judge0 runs on `http://127.0.0.1:2358` and uses `X-Auth-Token` when configured. The frontend calls CodeStage. The Express service and its worker call Judge0 from the backend.
