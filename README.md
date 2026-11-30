# TERMINUS

> **Every vulnerability has an end.**  
> AI-assisted code security review and dependency vulnerability intelligence.

TERMINUS is a MERN-stack security workspace. Users can create an account, scan dependency manifests, upload supported source files, review security findings, track remediation, and export reports.

## Capabilities

- React + Vite application with a two-tone neo-brutalist dark/light interface.
- Sign-in and registration with bcrypt password hashing and JWT sessions.
- Workspace-scoped scans and findings when MongoDB is configured.
- Empty first-run dashboard: metrics and charts populate from actual scans, not seeded sample data.
- Dependency scanning for npm `package.json` and Python `requirements.txt`, with optional OSV.dev lookups.
- Source upload and review for HTML, Python, C/C++, JavaScript/TypeScript, Java, PHP, Go, Ruby, Rust, and shell files (250 KB limit).
- Optional OpenAI model review through the server-side Responses API.
- Local AI security chat using Ollama and a configurable local model (tested with Qwen3:30B).
- MongoDB-backed conversation history, scoped to authenticated users.
- Local pattern-based static checks when no AI key is configured.
- Findings inventory, severity breakdown, scan activity, status workflow, scan history, and JSON report export.
- Prototype Lab switchboard for presenting the integrated build, dependency scanner, source-review prototype, and clearly labelled local-agent roadmap.
- Vercel serverless Express API adapter and same-origin Vite deployment routing.

## Architecture

```
React + Vite
  ├── Authentication and dashboard
  ├── Manifest scan and source-file upload
  └── Findings / reports / remediation workflow
          │ REST + JWT
          ▼
Node.js + Express
  ├── bcrypt + JWT authentication
  ├── Safe manifest parser + OSV.dev (optional)
  ├── Source static checks
  └── OpenAI Responses API (optional, server-side key)
          │
          ▼
MongoDB / Mongoose (users, scans, findings, conversations)
```

## Requirements

- Node.js 20+ (Node 22 LTS recommended)
- npm 10+
- MongoDB 7+ for persistent accounts, scan history, and chat conversations (optional for local demonstration)
- Ollama for local AI chat (optional; install separately from https://ollama.com)
- OpenAI API key for model-powered code review (optional)
- Internet access for live OSV lookups (optional)

## Quick start

```bash
npm install
cp .env.example .env
npm run dev
```

Frontend: http://localhost:5173  
API health: http://localhost:5000/api/health

After pulling updates, run `npm install` again so the new server dependencies are installed.

## Environment configuration

Set these values in the root `.env` file:

| Variable | Purpose |
|---|---|
| `PORT` | API port (default 5000) |
| `MONGODB_URI` | MongoDB connection string; enables persistent accounts and scan history |
| `JWT_SECRET` | Long, random secret used to sign sessions; change before any deployment |
| `OPENAI_API_KEY` | Optional server-side API key for AI code review |
| `OPENAI_MODEL` | Optional model name for OpenAI code review (default `gpt-4.1-mini`) |
| `OLLAMA_BASE_URL` | Local Ollama API URL (default `http://127.0.0.1:11434`) |
| `OLLAMA_MODEL` | Local chat model (default `qwen3:30b`) |
| `OLLAMA_NUM_CTX` | Ollama context window (default `4096`) |
| `CLIENT_ORIGIN` | Allowed frontend origin |
| `OSV_API_URL` | OSV query endpoint |
| `ENABLE_LIVE_OSV` | Enable live dependency lookups (default false) |
| `VITE_API_URL` | Frontend API base URL |

Never commit API keys, database credentials, or production JWT secrets.

## Authentication modes

- With `MONGODB_URI`, user accounts are persisted and passwords are stored as bcrypt hashes. Scan and finding records are scoped to the authenticated user.
- Without MongoDB, registration and login use an in-memory demonstration account store. Accounts and scan history reset when the server restarts. This mode is for local demos only, not production.

## Source code review

1. Sign in and open **AI assistant**.
2. Upload a supported source file (maximum 250 KB).
3. Select **Run security review**.
4. If `OPENAI_API_KEY` is configured, TERMINUS sends the source text to the configured model through the backend. The key is never sent to the browser.
5. Without a model key, local pattern-based checks run and the UI labels the result as static analysis.
6. Review findings, evidence, line references (when available), and suggested remediation.

Uploaded source is treated as untrusted text. TERMINUS does not compile, execute, install, or run uploaded code. Avoid uploading secrets, private keys, credentials, or proprietary code unless you have approval to send it to the configured AI provider.

AI and static-analysis findings can be incomplete or incorrect. They are security-review assistance, not proof that a project is safe. Validate findings and fixes with tests and qualified review.

## Dependency scanning

- npm: upload or paste a `package.json` dependency manifest.
- Python: upload or paste a `requirements.txt` dependency manifest.
- OSV.dev lookups are optional and disabled by default. Set `ENABLE_LIVE_OSV=true` to enable them.
- A missing advisory result does not mean a dependency is secure.

## API

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Sign in |
| GET | `/api/health` | Service and AI configuration status |
| GET | `/api/dashboard` | Authenticated workspace metrics |
| GET | `/api/scans` | Authenticated scan history |
| POST | `/api/scans` | Dependency manifest scan |
| GET | `/api/findings` | Authenticated findings |
| PATCH | `/api/findings/:id/status` | Update finding status |
| POST | `/api/code/analyze` | Authenticated source-file review |
| GET | `/api/chat/health` | Check local Ollama and configured model availability |
| GET | `/api/chat/conversations` | List the authenticated user's conversations |
| GET | `/api/chat/conversations/:id` | Retrieve a conversation |
| POST | `/api/chat/message` | Send a message to the local AI model and persist the exchange |

Protected endpoints require `Authorization: Bearer <token>`.

## Local AI chat (Ollama)

TERMINUS includes a backend integration for local AI conversations using Ollama.
The integration has been tested with Qwen3:30B and stores conversation history
in MongoDB for the authenticated user.

### Setup

1. Install Ollama from https://ollama.com.
2. Download the configured model:

   ```bash
   ollama pull qwen3:30b
   ```

3. Start Ollama. Its local API normally listens on `http://127.0.0.1:11434`.
4. Configure the following values in the root `.env` file:

   ```env
   OLLAMA_BASE_URL=http://127.0.0.1:11434
   OLLAMA_MODEL=qwen3:30b
   OLLAMA_NUM_CTX=4096
   ```

5. Ensure MongoDB is configured with `MONGODB_URI`.
6. Start TERMINUS using `npm run dev`.
7. Sign in and use the authenticated chat API.

### Chat API

All chat routes require a valid bearer token.

- `GET /api/chat/health` checks whether Ollama and the configured model are available.
- `GET /api/chat/conversations` lists the signed-in user's conversations.
- `GET /api/chat/conversations/:id` retrieves a conversation belonging to that user.
- `POST /api/chat/message` accepts a message and an optional `conversationId`.

Example request body:

```json
{
  "message": "Explain the security risks of storing passwords in plaintext"
}
```

The response includes the conversation ID, generated answer, model name, and execution mode.
Conversation messages are persisted in MongoDB.

This integration runs locally on the machine hosting the backend. A cloud deployment
cannot reach a developer's `127.0.0.1` Ollama instance. Deployments need a separately
hosted and securely reachable inference service.

The current integration is backend functionality. It does not imply that a dedicated
chat UI, fine-tuning pipeline, or autonomous remediation agent is implemented.

## MongoDB Atlas setup

TERMINUS uses Mongoose models for users, scans, findings, and conversations. MongoDB becomes the persistent system of record when `MONGODB_URI` is set; without it, local development intentionally falls back to ephemeral demo storage.

1. Create a free MongoDB Atlas cluster at https://www.mongodb.com/atlas.
2. Create a database user with a strong password. This is separate from your Atlas website login.
3. In **Network Access**, allow your development machine's IP. For a Vercel deployment, configure an appropriate Atlas network access strategy; do not leave broad access enabled permanently.
4. Choose **Connect → Drivers → Node.js** and copy the SRV connection string.
5. Replace the placeholders with your database username, URL-encoded password, and cluster hostname. Use the database name `terminus`.
6. Put the resulting URI in the root `.env` as `MONGODB_URI=...`. Never commit it.
7. Restart the backend and check `http://localhost:5000/api/health`. The database field should report `connected`.

With MongoDB configured, account records (bcrypt password hashes), scans, and findings persist across restarts. Existing accounts created in demo mode are in-memory only and must be registered again after switching to Atlas.

## Vercel deployment

The repository includes a Vercel serverless Express adapter and a Vite static build configuration.

1. Push the repository to GitHub and import it into Vercel.
2. Keep the project root as the repository root. Vercel uses `vercel.json` to build `client/dist` and route `/api/*` requests to the Express function.
3. Add these environment variables in Vercel's project settings for the Production (and Preview, if desired) environments:
   - `MONGODB_URI`: the MongoDB Atlas SRV connection string
   - `JWT_SECRET`: a long, unique random secret (not the development placeholder)
   - `OPENAI_API_KEY`: optional provider key with available API billing/credits
   - `OPENAI_MODEL`: optional model name, default `gpt-4.1-mini`
   - `ENABLE_LIVE_OSV`: optional, `true` or `false`
   - `OSV_API_URL`: optional, defaults to OSV.dev
4. Deploy. Test registration, login, a scan, and a source review on the deployed URL.

The API key and MongoDB URI belong only in server-side Vercel environment variables. Do not prefix secrets with `VITE_`: Vite variables are bundled into browser assets. Re-deploy after changing environment variables.

The Vercel deployment hosts the web UI and API endpoints. It does not run a persistent desktop process or open VS Code on a visitor's machine. The local Ollama chat service is not automatically available to Vercel; a deployed backend needs its own reachable model-serving infrastructure. The local Vite development server proxies `/api` to Express on port 5000.

## AI model and local-agent strategy

TERMINUS combines deterministic local security rules, optional OpenAI code review, and a local Ollama-powered chat backend. Training a foundation model from scratch is not the right first milestone: it needs a large curated dataset, substantial compute, evaluation infrastructure, and ongoing safety work. Vercel is a deployment platform for the web app and serverless inference calls, not a GPU training cluster.

Recommended staged approach:

- **Now:** use local Ollama for conversational AI during local development, and the optional OpenAI API for source-code review. Hosted inference for cloud deployments requires a separately configured model-serving service. OpenAI API usage requires available API credits; a ChatGPT subscription does not fund API usage.
- **Next:** build a security-review dataset from licensed, sanitised code examples and expert-labelled findings; add evaluation tests for precision, recall, false positives, remediation correctness, and regression safety before considering fine-tuning.
- **Local hardware:** an RTX 5060 can be useful for experimenting with quantised open-weight models locally, depending on its available VRAM and model context size. The largest parameter count is not automatically the best choice; fit, latency, context window, and security-review quality matter more.
- **Cross-platform code agent:** implement a VS Code extension or local CLI companion for Windows, macOS, and Linux. It should read only a user-selected workspace, send minimal approved context to the hosted API, show a unified diff, require explicit approval before writing files, run tests only with consent, and support rollback. Vercel cannot itself access local files or launch a local VS Code process.

The local remediation agent is currently a roadmap prototype, not an implemented or deployed feature. TERMINUS does not execute uploaded code or automatically modify local projects.

## Local agent companions (early preview)

TERMINUS now includes two local, read-only workspace companions:

- **Standalone Node.js CLI:** works on Windows, macOS, and Linux with Node.js 20+.
- **VS Code extension:** scans the currently opened workspace, stores the bearer token using VS Code SecretStorage, and publishes findings as editor diagnostics.

### Standalone CLI

1. Start the TERMINUS backend and sign in to obtain a session token.
2. From the repository root, run:

```bash
TERMINUS_TOKEN="YOUR_BEARER_TOKEN" npm run agent -- "/path/to/project"
```

Optionally set `TERMINUS_API_URL=https://your-app.vercel.app/api` for a deployed backend. The CLI writes `terminus-agent-report.json` to the current working directory.

### VS Code extension

Open `extensions/vscode` in VS Code, press F5 to launch an Extension Development Host, then use the Command Palette:

1. **TERMINUS: Configure API and Session Token**
2. **TERMINUS: Scan Workspace**

For a Vercel deployment, set the extension's `terminus.apiUrl` workspace setting to `https://YOUR-APP.vercel.app/api`.

### Agent safety boundaries

The current local companions are analysis-only. They do not modify source files, execute project code, install packages, or run tests. They skip symlinks and common dependency/build directories, limit each run to 50 files, 250 KB per file, and 2 MB total, and only read supported source extensions. Source text is sent to the configured TERMINUS API; when a model provider is enabled, that source may also be sent to the provider. Obtain project-owner approval before scanning proprietary code.

Patch generation, human approval, backups/rollback, and opt-in test execution are planned follow-on capabilities. Do not treat the current preview as an autonomous code-fixing agent.

## Current limitations

- The no-MongoDB mode is ephemeral and intended only for local demonstration.
- The local static analyser uses targeted patterns; it is not a full compiler, SAST engine, or semantic code analysis system.
- OpenAI-based source review requires a valid provider key and network access. Local chat requires Ollama to be running and the configured model to be available.
- Local chat currently uses the backend API; a dedicated React chat interface and model fine-tuning are not yet implemented.
- Uploaded source review is currently request-based; very large repositories and multi-file project archives are not supported.
- No sandbox execution, dependency installation, exploit simulation, or automated code modification is performed.
- Production deployment still requires rate limiting, CSRF/session strategy review, audit logging, secure secret management, monitoring, and security testing.

## Academic project alignment

TERMINUS supports UN SDGs 9 (Industry, Innovation and Infrastructure), 10 (Reduced Inequalities), and 16 (Peace, Justice and Strong Institutions) by making software risk information more accessible and actionable.
