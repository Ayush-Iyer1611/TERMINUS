<!--
TERMINUS README
Visual language: charcoal / warm paper / signal lime / industrial mono labels.
Keep documentation aligned with implemented capabilities and clearly label roadmap items.
-->

<div align="center">

# TERMINUS<span style="color:#C8F169">®</span>

### DEPENDENCY INTELLIGENCE · APPLICATION SECURITY

**Every vulnerability has an end.**

A security workspace for dependency intelligence, source-code review, findings triage, and AI-assisted remediation guidance.

<br/>

<a href="https://terminus-ob82.onrender.com"><img src="https://img.shields.io/badge/OPEN_LIVE_APP-TERMINUS-171B1D?style=for-the-badge&logo=googlechrome&logoColor=C8F169" alt="Open live app"/></a>
<img src="https://img.shields.io/badge/STATUS-LIVE_BUILD-C8F169?style=for-the-badge&labelColor=171B1D" alt="Live build"/>
<img src="https://img.shields.io/badge/AI-OLLAMA_%2B_QWEN3-C8F169?style=for-the-badge&labelColor=171B1D" alt="Ollama and Qwen3"/>
<img src="https://img.shields.io/badge/STACK-MERN-171B1D?style=for-the-badge" alt="MERN stack"/>

<br/><br/>

| **LIVE APPLICATION** | **BACKEND HEALTH** |
|:---:|:---:|
| [terminus-ob82.onrender.com](https://terminus-ob82.onrender.com) | [terminus-api-g6uh.onrender.com/api/health](https://terminus-api-g6uh.onrender.com/api/health) |

<br/>

<sub>BUILT FOR DEVELOPERS WHO WANT SECURITY SIGNAL, NOT NOISE.</sub>

</div>

---

## 00 / SYSTEM OVERVIEW

TERMINUS is a web-based security workspace that brings dependency vulnerability intelligence and source-code security review into one interface. It combines deterministic checks, optional live vulnerability lookups, and a locally hosted language model for AI-assisted review and explanation.

The interface follows TERMINUS's industrial dashboard language: high-contrast charcoal surfaces, signal-lime status accents, squared panels, compact mono labels, and bold condensed headings.

### What TERMINUS does

- **Dependency intelligence** — parse npm and Python dependency manifests and optionally query OSV.dev for known advisories.
- **Source review** — inspect supported source files with local pattern-based checks and an Ollama-powered AI review.
- **Findings management** — inspect severity, evidence, recommendations, and remediation status.
- **AI assistance** — ask follow-up questions about a reviewed file and its findings.
- **Workspace history** — persist scans, findings, and conversations in MongoDB, scoped to the authenticated user.
- **Operational visibility** — check API, database, and configured Ollama availability.

> **Security boundary:** TERMINUS analyses source as text. It does not compile or execute uploaded code, install dependencies, simulate exploits, or automatically modify a project.

---

## 01 / PRODUCT SURFACE

| Workspace | Purpose | Main output |
|---|---|---|
| Dashboard | Snapshot of workspace activity and risk | Metrics, recent scans, severity totals |
| Dependency scanner | Inspect npm and Python manifests | Dependencies, advisory matches, risk score |
| Findings | Triage detected issues | Severity, evidence, recommendation, status |
| Scan history | Revisit previous scans | Scan records and associated findings |
| AI assistant | Review a source file and ask questions | AI/static review summary and findings |
| Pipeline / Workflow / About | Explain the product and project | Process, architecture context, team/project information |

### Interface design tokens

<table>
<tr><td width="25%"><strong>BASE</strong><br/><code>#171B1D</code></td><td width="25%"><strong>SIGNAL LIME</strong><br/><code>#C8F169</code></td><td width="25%"><strong>WARM PAPER</strong><br/><code>#FFF9E9</code></td><td width="25%"><strong>INK</strong><br/><code>#171512</code></td></tr>
<tr><td bgcolor="#171B1D">&nbsp;</td><td bgcolor="#C8F169">&nbsp;</td><td bgcolor="#FFF9E9">&nbsp;</td><td bgcolor="#171512">&nbsp;</td></tr>
</table>

**Typography:** Space Grotesk for interface text, Barlow Condensed for high-impact headings, and DM Mono for technical labels and status readouts.

---

## 02 / SYSTEM ARCHITECTURE

### High-level topology

```mermaid
flowchart TB
    U["Developer / Analyst"] --> UI["TERMINUS Web UI<br/>React + Vite"]
    UI -->|"HTTPS · REST · JWT"| API["Express API<br/>Node.js"]
    API --> AUTH["Authentication<br/>bcrypt + JWT"]
    API --> SCAN["Dependency Scanner"]
    API --> REVIEW["Source Review Pipeline"]
    API --> CHAT["Assistant API"]
    SCAN --> OSV["OSV.dev<br/>Optional advisory lookup"]
    REVIEW --> STATIC["Static Pattern Checks"]
    REVIEW --> OLLAMA["Ollama · Qwen3<br/>Structured JSON review"]
    CHAT --> OLLAMA
    API <--> DB[("MongoDB<br/>Users · Scans · Findings · Conversations")]
    OLLAMA -. "Local inference host / secured bridge" .-> API
```

### Runtime responsibilities

| Layer | Technology | Responsibility |
|---|---|---|
| Client | React 18, Vite 6 | Dashboard, forms, findings, upload and review experience |
| API | Node.js, Express 4 | Authentication, validation, business logic, API responses |
| Persistence | MongoDB, Mongoose 8 | Users, scans, findings, conversation history |
| Password security | bcryptjs | Password hashing |
| Session security | JSON Web Tokens | Authenticated API access |
| Dependency intelligence | OSV.dev API | Optional known-vulnerability lookup |
| AI inference | Ollama | Local model inference |
| AI model | Qwen3 (tested with `qwen3:30b`) | Security review and conversational explanations |
| Hosting | Render (current live deployment) | Public web app and API hosting |

### Request lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Browser as React Client
    participant API as Express API
    participant DB as MongoDB
    participant AI as Ollama / Qwen3

    User->>Browser: Sign in
    Browser->>API: POST /api/auth/login
    API->>DB: Find user
    API-->>Browser: JWT + user profile
    User->>Browser: Submit source file
    Browser->>API: POST /api/code/analyze
    API->>API: Validate file and run static checks
    API->>AI: Request structured security review
    AI-->>API: JSON summary and findings
    API->>DB: Save scan and findings
    API-->>Browser: Review result + severity counts
    User->>Browser: Ask a follow-up question
    Browser->>API: POST /api/code/ask
    API->>AI: Context + question
    AI-->>API: Answer
    API-->>Browser: Assistant response
```

---

## 03 / CORE WORKFLOWS

### A. Dependency intelligence

Supported manifest inputs:

- **npm:** `package.json`
- **Python:** `requirements.txt` (PyPI ecosystem)

```mermaid
flowchart TD
    A["Select dependency manifest"] --> B["Validate and parse manifest"]
    B --> C["Extract package names and versions"]
    C --> D{"Live OSV lookup enabled?"}
    D -- Yes --> E["Query OSV.dev"]
    D -- No --> F["Continue without live advisory lookup"]
    E --> G["Normalize advisory matches"]
    F --> H["Build scan result"]
    G --> H
    H --> I["Calculate risk score"]
    I --> J["Persist scan and findings"]
    J --> K["Show results in TERMINUS"]
```

**Scanner behaviour**

- Supports npm and PyPI ecosystems.
- Enforces a maximum of 500 dependencies per scan.
- Sorts returned findings by severity weighting.
- Uses optional OSV.dev lookups; live lookups are disabled unless configured.
- A missing advisory match is not proof that a package is safe.

### B. Source-code security review

Supported source extensions:

| Language / format | Extensions |
|---|---|
| HTML | `.html`, `.htm` |
| Python | `.py` |
| C / C++ | `.c`, `.h`, `.cpp`, `.hpp` |
| JavaScript / TypeScript | `.js`, `.jsx`, `.ts`, `.tsx` |
| Java | `.java` |
| PHP | `.php` |
| Go | `.go` |
| Ruby | `.rb` |
| Rust | `.rs` |
| Shell | `.sh` |

**Upload limit:** 250 KB per source file.

```mermaid
flowchart TD
    A["Upload source file"] --> B["Check extension, content and size"]
    B --> C["Run deterministic pattern checks"]
    C --> D["Send bounded source context to Ollama"]
    D --> E{"AI review succeeds?"}
    E -- Yes --> F["Parse structured JSON response"]
    E -- No --> G["Return static-analysis result"]
    F --> H["Normalize and merge findings"]
    G --> I["Use static findings"]
    H --> J["Persist scan + findings"]
    I --> J
    J --> K["Display summary, severity and evidence"]
```

The review pipeline combines static pattern matches with AI-generated analysis. The AI response is requested as JSON and normalized into a consistent finding structure. If AI review is unavailable, the source review route falls back to local static checks.

### C. Follow-up AI assistant

The assistant receives:

- The user's question.
- The reviewed file name.
- A bounded source excerpt.
- The associated findings.

The prompt explicitly treats uploaded source and findings as untrusted data. When a question requests a word limit (for example, "explain this in 10 words"), the API extracts a maximum word count, instructs the model to produce a complete concise sentence, and applies a response-length guard.

The assistant is explanatory support—not a substitute for manual validation or a full application-wide security audit.

### D. Finding lifecycle

```mermaid
stateDiagram-v2
    [*] --> Open
    Open --> InProgress: Begin remediation
    InProgress --> Resolved: Fix verified
    Resolved --> Open: Issue reappears
    InProgress --> Open: Work paused / fix rejected
```

Severity levels:

| Severity | Meaning |
|---|---|
| **CRITICAL** | Potentially severe issue requiring urgent validation and prioritisation |
| **HIGH** | Significant security concern that should be investigated promptly |
| **MEDIUM** | Meaningful risk that should be assessed and scheduled |
| **LOW** | Lower-impact signal that should still be reviewed |

Severity is a prioritisation signal, not a guarantee of exploitability.

---

## 04 / DATA MODEL

MongoDB is the persistent system of record when `MONGODB_URI` is configured.

```mermaid
erDiagram
    USER ||--o{ SCAN : owns
    USER ||--o{ FINDING : owns
    USER ||--o{ CONVERSATION : owns
    SCAN ||--o{ FINDING : contains
    CONVERSATION ||--o{ MESSAGE : contains

    USER {
      ObjectId _id
      string name
      string email
      string passwordHash
    }
    SCAN {
      ObjectId _id
      ObjectId ownerId
      string projectName
      string ecosystem
      string status
      number dependencyCount
      number findingCount
      number riskScore
      date createdAt
    }
    FINDING {
      ObjectId _id
      ObjectId ownerId
      ObjectId scanId
      string title
      string severity
      string status
      number score
      number line
      string evidence
      string recommendation
    }
    CONVERSATION {
      ObjectId _id
      ObjectId ownerId
      string title
      date updatedAt
    }
    MESSAGE {
      string role
      string content
      date createdAt
    }
```

**Ownership model:** scan, finding, and conversation queries are scoped to the authenticated user's ID. Conversation history is limited to the signed-in user's records.

---

## 05 / API REFERENCE

All endpoints are relative to `/api`. Protected endpoints require:

```http
Authorization: Bearer <JWT>
Content-Type: application/json
```

### Authentication

| Method | Route | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Register an account |
| POST | `/auth/login` | Public | Authenticate and issue JWT |
| GET | `/auth/me` | JWT | Get current user profile |

Registration requires a valid email, a name of 2–80 characters, and a password of at least 10 characters. JWT sessions currently expire after 12 hours.

### Workspace and scanning

| Method | Route | Access | Description |
|---|---|---|---|
| GET | `/health` | Public | API, database mode, and Ollama status |
| GET | `/dashboard` | JWT | Workspace metrics and recent scans |
| GET | `/scans` | JWT | List authenticated user's scans |
| GET | `/scans/:id` | JWT | Retrieve one scan and its findings |
| POST | `/scans` | JWT | Scan a dependency manifest |
| GET | `/findings` | JWT | List findings; supports severity/status filters |
| PATCH | `/findings/:id/status` | JWT | Update finding workflow status |

### Source review and AI

| Method | Route | Access | Description |
|---|---|---|---|
| POST | `/code/analyze` | JWT | Review a source file |
| POST | `/code/ask` | JWT | Ask a question about source and findings |
| GET | `/chat/health` | JWT | Check Ollama connectivity and model availability |
| GET | `/chat/conversations` | JWT | List the current user's conversations |
| GET | `/chat/conversations/:id` | JWT | Retrieve one owned conversation |
| POST | `/chat/message` | JWT | Send a message and persist the exchange |

### Example: dependency scan

```http
POST /api/scans
Authorization: Bearer <JWT>
Content-Type: application/json
```

```json
{
  "projectName": "sample-node-service",
  "ecosystem": "npm",
  "fileName": "package.json",
  "manifest": "{\"dependencies\":{\"express\":\"4.18.2\"}}"
}
```

### Example: source review

```http
POST /api/code/analyze
Authorization: Bearer <JWT>
Content-Type: application/json
```

```json
{
  "fileName": "app.py",
  "sourceCode": "print('Review this source')"
}
```

### Example: AI follow-up

```http
POST /api/code/ask
Authorization: Bearer <JWT>
Content-Type: application/json
```

```json
{
  "question": "Explain the highest-risk finding in 30 words.",
  "fileName": "app.py",
  "sourceCode": "print('Review this source')",
  "findings": []
}
```

---

## 06 / LOCAL DEVELOPMENT

### Prerequisites

| Dependency | Version / requirement |
|---|---|
| Node.js | 20 or later (Node 22 LTS recommended) |
| npm | 10 or later |
| MongoDB | Atlas or local MongoDB for persistence |
| Ollama | Optional; required for local Qwen3 inference |
| OSV.dev access | Optional; required for live advisory lookups |

### Clone and install

```bash
git clone https://github.com/Ayush-Iyer1611/TERMINUS.git
cd TERMINUS
npm install
```

Create the root environment file:

```bash
cp .env.example .env
```

Edit `.env` with your local configuration, then start the client and API together:

```bash
npm run dev
```

| Service | Local URL |
|---|---|
| Vite client | http://localhost:5173 |
| Express API | http://localhost:5000 |
| Health check | http://localhost:5000/api/health |
| Ollama API (default) | http://127.0.0.1:11434 |

The Vite development server proxies `/api` requests to the local Express API.

### Environment variables

| Variable | Purpose | Default / notes |
|---|---|---|
| `PORT` | Express listening port | `5000` |
| `MONGODB_URI` | MongoDB connection string | Required for persistent data |
| `JWT_SECRET` | JWT signing secret | Set a long, random value |
| `OLLAMA_BASE_URL` | Ollama API base URL | `http://127.0.0.1:11434` |
| `OLLAMA_MODEL` | Model tag to use | `qwen3:30b` |
| `OLLAMA_NUM_CTX` | Model context window | `4096` |
| `OLLAMA_BRIDGE_TOKEN` | Optional bearer token for secured Ollama bridge | Must match bridge configuration |
| `ENABLE_LIVE_OSV` | Enable live OSV lookups | Disabled unless set to `true` |
| `OSV_API_URL` | OSV query endpoint | OSV.dev default |
| `CLIENT_ORIGIN` | Allowed browser origin | Configure for deployment |
| `VITE_API_URL` | Client API base URL override | Usually unset for same-origin routing |

**Never commit `.env`, database credentials, bridge tokens, JWT secrets, or API keys.** Vite variables are bundled into browser assets; never put secrets in `VITE_*` variables.

### Start local Qwen3

1. Install Ollama from [ollama.com](https://ollama.com).
2. Pull the model configured in `OLLAMA_MODEL`:

   ```bash
   ollama pull qwen3:30b
   ```

3. Start Ollama:

   ```bash
   ollama serve
   ```

4. Configure the server environment:

   ```env
   OLLAMA_BASE_URL=http://127.0.0.1:11434
   OLLAMA_MODEL=qwen3:30b
   OLLAMA_NUM_CTX=4096
   ```

5. Check `/api/health` and `/api/chat/health` after the API starts.

Model availability depends on machine memory, VRAM, quantisation, context size, and concurrent workload. A model tag being configured does not mean the model is currently loaded or reachable.

### Useful commands

```bash
npm run dev       # Start client and API in development
npm run build     # Build the React client
npm start         # Start the server workspace
node --check server/src/routes/code.js
```

---

## 07 / DEPLOYMENT TOPOLOGY

The current public demo is hosted on Render. The frontend and API are separate public services.

```mermaid
flowchart TB
    Visitor["Public browser"] --> WEB["Render Web Service<br/>TERMINUS frontend"]
    WEB -->|"HTTPS API requests"| API["Render API Service"]
    API <--> DB[("MongoDB Atlas")]
    API -->|"HTTPS + bearer token"| TUNNEL["Secured inference bridge<br/>when configured"]
    TUNNEL --> OLLAMA["Ollama on inference host"]
    OLLAMA --> MODEL["Qwen3 model"]
```

### Live endpoints

- **Web application:** [https://terminus-ob82.onrender.com](https://terminus-ob82.onrender.com)
- **API health:** [https://terminus-api-g6uh.onrender.com/api/health](https://terminus-api-g6uh.onrender.com/api/health)

### Important inference-host constraint

A cloud API cannot reach a developer machine's `127.0.0.1` address. If the deployed API uses a local Ollama host, that host must be made reachable through a separately configured, secured inference bridge or replaced with a hosted inference service.

For a temporary Cloudflare Quick Tunnel setup:

- Run Ollama on the inference machine.
- Run the local bridge bound to loopback and protect it with a strong bearer token.
- Start the tunnel to the bridge's local port.
- Set `OLLAMA_BASE_URL` and `OLLAMA_BRIDGE_TOKEN` in the API service environment.
- Keep the inference machine, Ollama, bridge, and tunnel online.
- If a Quick Tunnel URL changes, update the API environment and redeploy.

A temporary tunnel is a demo connectivity mechanism, not a high-availability production inference architecture. Do not expose an unauthenticated Ollama endpoint to the public internet.

### Deployment checklist

- [ ] Set a unique production `JWT_SECRET`.
- [ ] Configure `MONGODB_URI` and restrict database network access.
- [ ] Configure the correct frontend origin / CORS policy.
- [ ] Configure inference connectivity and bridge authentication if using local Ollama.
- [ ] Confirm `/api/health` reports the expected database and AI status.
- [ ] Test registration, login, dependency scan, source review, and findings workflow.
- [ ] Review Render logs and test the app from a separate browser session.

---

## 08 / SECURITY MODEL & LIMITATIONS

### Implemented safeguards

- Passwords are hashed with bcryptjs (12 salt rounds in the current registration route).
- Authenticated API requests use signed JWT bearer tokens.
- User-owned scans, findings, and conversations are queried with owner scoping.
- Source uploads are limited to supported extensions and 250 KB.
- Source review treats source text and findings as untrusted input to the model.
- AI source-review output is requested in JSON and normalized before use.
- Local Ollama bridge requests can be protected with a bearer token.
- Uploaded code is analysed as text; it is not executed by the review pipeline.

### Threat-boundary diagram

```mermaid
flowchart LR
    subgraph Untrusted["UNTRUSTED INPUT"]
      SRC["Uploaded source"]
      MAN["Dependency manifest"]
      Q["Assistant question"]
    end
    subgraph Controls["TERMINUS CONTROLS"]
      VAL["Input validation / size limits"]
      AUTH["JWT authentication"]
      OWN["Owner-scoped data access"]
      PROMPT["Prompt boundary instructions"]
      PARSE["Structured output parsing"]
    end
    subgraph Services["PROCESSING"]
      RULES["Static pattern checks"]
      MODEL["Ollama / Qwen3"]
      DB[("MongoDB")]
    end
    SRC --> VAL --> RULES
    MAN --> VAL
    Q --> AUTH --> PROMPT --> MODEL
    RULES --> PROMPT
    MODEL --> PARSE --> DB
    OWN --> DB
```

### Known limitations

- Pattern-based static analysis is intentionally narrow and can produce false positives or miss vulnerabilities.
- AI findings can be incomplete, incorrect, or sensitive to the supplied context.
- Dependency lookup coverage depends on OSV.dev data and successful network access.
- Source review is single-file and request-based; it is not a full repository SAST engine.
- Uploaded source and questions may be sent to the configured model host. Do not upload secrets or proprietary source without authorization.
- The application does not sandbox, compile, execute, or exploit uploaded code.
- No automatic code rewriting or autonomous remediation is implemented.
- A local Ollama process is not inherently available to a cloud deployment.
- Production hardening still requires comprehensive rate limiting, monitoring, audit logging, deployment-specific security review, backup strategy, and independent penetration testing.

**A clean scan is not a security certification.** Validate important findings against the full application, test remediations, and obtain qualified review.

---

## 09 / PROJECT STRUCTURE

```text
TERMINUS/
├── client/
│   ├── src/
│   │   ├── App.jsx              # Main application shell and navigation
│   │   ├── AuthScreen.jsx       # Authentication experience
│   │   ├── ProjectPages.jsx     # Pipeline, Workflow and About pages
│   │   ├── styles.css           # TERMINUS visual system and layout
│   │   └── main.jsx             # React entry point
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── src/
│   │   ├── config/              # Database configuration
│   │   ├── middleware/          # JWT authentication and API middleware
│   │   ├── models/              # User, Scan, Finding, Conversation
│   │   ├── routes/              # Auth, workspace, code review and chat APIs
│   │   ├── services/            # Scanner, OSV, Ollama and code analysis
│   │   ├── app.js               # Express application
│   │   └── index.js             # Server entry point
│   └── package.json
├── packages/
│   └── terminus-agent/          # Local CLI companion
├── extensions/
│   └── vscode/                  # VS Code extension companion
├── .env.example
├── package.json                # npm workspaces and root scripts
├── vercel.json                 # Vercel routing/build configuration
└── README.md
```

The tree above describes the principal application areas. Individual helper modules and assets may be added as the project evolves.

---

## 10 / CONTRIBUTION & ENGINEERING NOTES

### Working agreement

1. Create a feature branch from the active integration branch.
2. Keep changes scoped to the feature being developed.
3. Never commit secrets, local tunnel configuration, generated reports, or `.env`.
4. Run syntax checks and a production build where applicable.
5. Review the staged diff before committing.
6. Include clear commit messages and describe any deployment/environment changes.

### Suggested validation

```bash
# Validate the source review route syntax
node --check server/src/routes/code.js

# Build the frontend
npm run build

# Inspect whitespace errors
git diff --check

# Review only staged changes
git diff --cached --stat
git diff --cached
```

Do not use broad staging commands when unrelated local files are present. Stage the intended files explicitly.

---

## 11 / ROADMAP

The following are future directions, not claims of currently shipped functionality.

| Track | Direction |
|---|---|
| Analysis quality | Expand language-aware rules, test corpus, false-positive tracking |
| Dependency intelligence | Improve ecosystem coverage and advisory context |
| Review experience | Multi-file project context and richer evidence navigation |
| Remediation | Human-approved patch suggestions, diffs, backups, rollback |
| Local tooling | Improve CLI and editor companion workflows |
| Operations | Rate limiting, audit trail, monitoring, production inference service |
| Model evaluation | Measure precision, recall, consistency, and remediation quality |

### Safe remediation vision

```mermaid
flowchart TD
    A["Analyse project"] --> B["Generate proposed patch"]
    B --> C["Show unified diff"]
    C --> D{"Human approval?"}
    D -- No --> E["Discard proposal"]
    D -- Yes --> F["Create backup"]
    F --> G["Apply approved patch"]
    G --> H["Run user-approved tests"]
    H --> I{"Tests pass?"}
    I -- Yes --> J["Review and accept"]
    I -- No --> K["Rollback / inspect"]
```

The workflow above is a design direction. TERMINUS does not currently apply patches or execute tests automatically.

---

## 12 / PROJECT IMPACT

TERMINUS is aligned with the intent of the following United Nations Sustainable Development Goals:

<div align="center">

| SDG 9 | SDG 10 | SDG 16 |
|:---:|:---:|:---:|
| **Industry, Innovation & Infrastructure** | **Reduced Inequalities** | **Peace, Justice & Strong Institutions** |
| Resilient digital infrastructure | More accessible security knowledge | Safer and more trustworthy software systems |

</div>

---

## 13 / CREDITS

**TERMINUS — Dependency Intelligence**

Created as an academic software security project.

- **Ayush Iyer** — Lead Developer & Project Lead
- **Bhakti** — Project team
- **Bhuvan** — Project team
- **Bhavishya** — Project team

---

<div align="center">

### TERMINUS / END OF DOCUMENT

**SECURITY IS A PROCESS. MAKE IT VISIBLE.**

<sub>Review evidence · Prioritise risk · Validate remediation</sub>

<br/>

<a href="https://terminus-ob82.onrender.com">OPEN TERMINUS</a> · <a href="https://github.com/Ayush-Iyer1611/TERMINUS">SOURCE REPOSITORY</a>

</div>
