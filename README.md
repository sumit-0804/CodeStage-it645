# CodeStage

CodeStage is a MERN coding-practice platform. Candidates browse and filter problems, run code against visible cases, and submit solutions for grading against visible and hidden cases. Profiles track activity and solved problems. The leaderboard ranks users by solved problems, and admins manage the problem bank.

- [Live application on Vercel](https://code-stage-it645.vercel.app/)
- [Production API health on Render](https://codestage-it645-api.onrender.com/api/health)
- [Verified IT645 application release `a0d101c`](https://github.com/sumit-0804/CodeStage-it645/commit/a0d101ca0f7d610f05110cc071a20c6858383062)
- [GitHub deployment history](https://github.com/sumit-0804/CodeStage-it645/deployments)
- [Original project and commit history](https://github.com/unadkat7/CodeStage)

## Team

| Member | GitHub |
| --- | --- |
| Sumit Goyal | [sumit-0804](https://github.com/sumit-0804) |
| Jay Unadkat | [unadkat7](https://github.com/unadkat7) |
| Kushal Thakkar | [KushalThakkar09](https://github.com/KushalThakkar09) |

## Local setup

Use Node.js 22.12+ and Docker with Compose on an x86-64 Linux engine with cgroup v2. On Windows, select Linux containers in Docker Desktop. Run the following from the repository root in PowerShell. These commands create local configuration if the files are absent.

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
docker compose -f infra/judge0.compose.yaml up -d --build --wait
npm ci --prefix backend
npm ci --prefix frontend
npm run seed --prefix backend
```

In separate terminals, run `npm start --prefix backend` and `npm run dev --prefix frontend`. Open [the local frontend](http://localhost:5173). The backend includes both the Express API and the BullMQ worker. `npm run seed --prefix backend` adds missing sample problems by title.

The Judge0 image builds [Isolate 2.7](https://github.com/ioi/isolate/tree/v2.7) for cgroup v2 and retains cgroup-backed CPU and memory limits in the server and worker containers. The first build downloads the pinned Isolate source and the build dependencies. Run **Judge0 preflight** in the Postman collection before using **Run** or **Submit**. The Python request should return status ID `3` and output `42`.

If Judge0 cannot initialize its cgroup on your Docker engine, run the same Compose file on a cgroup v2 Linux VM and forward its loopback port with `ssh -N -L 2358:127.0.0.1:2358 user@judge0-vm`. Set the backend's `JUDGE0_AUTH_TOKEN` to the VM's `AUTHN_TOKEN`.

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

## Deploy with Render, MongoDB Atlas, and Vercel

The [Render Blueprint](render.yaml) creates one Free web service for Express and the BullMQ worker, plus a private Free Render Key Value queue in Singapore. MongoDB Atlas stores application data, Vercel hosts the frontend, and OnlineCompiler.io runs submissions through its Judge0-compatible API. Render can put the service to sleep when idle, and a queue restart can drop pending jobs. [Render free-tier limits](https://render.com/docs/free)

1. **Prepare Atlas.** Create a dedicated database user with read/write access to the application database. Copy the Atlas Node.js connection string and include the database name before the query string. Preserve its capitalization if you already have a database. Add the Render region's outbound CIDR ranges to the Atlas project access list. Check the web service's **Connect → Outbound** tab once it is created. If you add the ranges after the first deploy attempt, retry the failed deploy. [Atlas connection setup](https://www.mongodb.com/docs/atlas/connect-to-database-deployment/) · [Render outbound addresses](https://render.com/docs/outbound-ip-addresses)
2. **Get a hosted compiler key.** Create an OnlineCompiler.io key. The Blueprint sets `JUDGE0_API_URL` to `https://api.onlinecompiler.io/api/judge0`. Enter your key as `JUDGE0_AUTH_TOKEN` in Render. [Get an API key](https://api.onlinecompiler.io/compilers/api-keys/) · [Judge0 compatibility](https://onlinecompiler.io/docs/judge0)
3. **Connect the repository to Render.** Create a Blueprint from the GitHub branch containing these changes. Enter `MONGO_URI`, `JUDGE0_AUTH_TOKEN`, and `CLIENT_URL` when prompted. Use the intended Vercel origin for `CLIENT_URL` without a trailing slash. If the final Vercel URL is assigned later, update that setting and redeploy the API. Render generates `JWT_SECRET` and links the private queue. On startup, the service seeds missing problems before launching the API and worker. [Render Blueprints](https://render.com/docs/infrastructure-as-code)
4. **Deploy the frontend to Vercel.** Import the same GitHub branch, select `frontend` as the root directory, and choose Vite with Node.js 22.x. Set `VITE_API_BASE_URL` to the new Render service's HTTPS origin plus `/api`. Set `VITE_BACKEND_URL` to the same origin without `/api`. Deploy after setting the variables and verify that the Vercel origin matches `CLIENT_URL` on Render. Keep database credentials and the Judge0 token in Render. [Vercel Vite setup](https://vercel.com/docs/frameworks/frontend/vite)
5. **Verify the release.** Check `/api/health` and run the Postman collection's **Candidate flow** with `api` set to the deployed API URL ending in `/api` and `password` set to a unique test password. This creates a test account and verifies that the worker grades a queued submission. Run **Judge0 preflight** separately with the hosted compiler URL as `judge0` and your compiler key as `judge0Token`. Run **Admin CRUD** against the local test database. In the Vercel frontend, check a wrong answer, an accepted submission, submission history, and the leaderboard. Record the Git commit shown in the Render and Vercel deployment details. Keep the previous working release available for rollback.
