# Perpetua-Tools — Agent Infrastructure & Memory Studio

Web workbench and runtime studio for **Perpetua-Tools**, exported to [`diazMelgarejo/Perpetua-Tools-Google-ai-Studio`](https://github.com/diazMelgarejo/Perpetua-Tools-Google-ai-Studio).

This application pairs the portable `.agent/` brain—episodic logs, candidate lessons, semantic rules, skills, and OramaSys v2 security invariants—with an Express + React + TypeScript web interface so operators and host agents can inspect, review, recall, and audit agent memory in the browser.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tri-Repo Architecture](#tri-repo-architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [API Reference](#api-reference)
- [Runtime & Persistence Behavior](#runtime--persistence-behavior)
- [Security Invariants](#security-invariants)

---

## Overview

Originally built around Python CLI utilities in `.agent/tools/` (`show.py`, `recall.py`, `learn.py`, `list_candidates.py`, `graduate.py`, `reject.py`, `memory_reflect.py`), **Perpetua-Tools** serves as the **L2 runtime and portable state layer** in the OramaSys ecosystem.

This Google AI Studio adaptation exposes those workflows through a Node.js/Express backend API and a dark-mode React SPA running on port `3000`.

---

## Features

| Module | Web Tab | CLI Equivalent | Capabilities |
| :--- | :--- | :--- | :--- |
| **Brain State Dashboard** | `Dashboard` | `.agent/tools/show.py` | Displays episode totals, 14-day failure counts, 14-day activity sparklines, accepted/provisional lesson metrics, candidate lifecycle distribution, and loaded skill counts. |
| **Candidate Review Queue** | `Review Queue` | `list_candidates.py`, `graduate.py`, `reject.py` | Filter candidates (`Awaiting Review`, `Graduated`, `Rejected`, `All`), search by claim/conditions/ID, inspect cluster size and salience, and graduate or reject candidates with rationale. |
| **Lessons & Intent Recall** | `Lessons & Recall` | `recall.py`, `learn.py` | **Recall Intent** scores graduated lessons against an operator's stated task; **Browse All** paginates and searches `lessons.jsonl`; **Teach Agent** stages and graduates new rules in one step. |
| **Episodic Experience Log** | `Episodic Log` | `AGENT_LEARNINGS.jsonl`, `memory_reflect.py` | Search and filter raw tool/session outcomes (`success` / `failure`), pain scores, importance ratings, and reflections, plus record new episodic reflections. |
| **Skills Catalog** | `Skills Catalog` | `.agent/skills/*` | Lists specialized skill modules from `.agent/skills/` and `_manifest.jsonl` with full `SKILL.md` inspection. |
| **Knowledge & Docs** | `Knowledge & Docs` | `.agent/AGENTS.md`, `memory/{semantic,working}/` | Read-only viewer (with path-traversal protection) for `AGENTS.md`, `PREFERENCES.md`, semantic memory docs, and working memory notes. |
| **Security Invariants** | `Invariants` | OramaSys v2 Contract | Documents the 5 enforced security invariants and includes a client-side **SSRF & Endpoint Policy Boundary Inspector** for testing target URLs against loopback, private-range, and metadata-IP rules. |

---

## Tri-Repo Architecture

Perpetua-Tools operates as Layer 2 within the lockstep three-repo architecture described in `.agent/AGENTS.md`:

1. **AlphaClaw (L1 — Infrastructure):** Hardware profiles, network watchers, sandboxes, and daemon coordination.
2. **Perpetua-Tools (L2 — Runtime & State):** Portable brain, episodic/semantic memory, candidate review lifecycle, and runtime harnesses.
3. **OramaSys (L3 — Planning & Methodology):** Stateless workflows, AFRP/CIDF verification gates, PR synthesizers, and integrative merge protocols.

---

## Tech Stack

- **Backend:** Node.js 22+, Express 5 (`server.ts`), `tsx`
- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), `lucide-react`
- **Portable Brain Data:** JSONL/JSON/Markdown stores under `.agent/`, `.agents/`, and `.claude/`

---

## Project Structure

```text
.
├── .agent/                      # Portable brain: memory, skills, protocols, harness & Python CLI tools
│   ├── AGENTS.md                # Authoritative agent rules, memory order, and security contract
│   ├── memory/
│   │   ├── candidates/          # Staged, graduated/, and rejected/ candidate JSON files
│   │   ├── episodic/            # AGENT_LEARNINGS.jsonl and snapshots
│   │   ├── personal/            # PREFERENCES.md
│   │   ├── semantic/            # lessons.jsonl, LESSONS.md, DECISIONS.md, domain knowledge
│   │   └── working/             # Session notes, review queue, and workspace state
│   ├── protocols/               # Delegation, path hygiene, permissions, hook patterns
│   ├── skills/                  # Skill directories and _manifest.jsonl
│   └── tools/                   # Python CLI utilities (show.py, recall.py, learn.py, etc.)
├── .agents/                     # Thin-wrapper skill mirrors
├── .claude/                     # Claude Code agents, commands, rules, and inherited instincts
├── src/
│   ├── components/
│   │   ├── Dashboard.tsx        # Main metrics & tri-repo overview
│   │   ├── EpisodicLog.tsx      # Episodic experience viewer & reflection modal
│   │   ├── Header.tsx           # Top navigation bar and status indicators
│   │   ├── KnowledgeDocs.tsx    # Markdown documentation reader
│   │   ├── LessonsRecall.tsx    # Intent recall, lesson browser, and teach form
│   │   ├── ReviewQueue.tsx      # Candidate review & graduation/rejection workflow
│   │   ├── SkillsCatalog.tsx    # Skill directory browser and SKILL.md inspector
│   │   └── SecurityInvariants.tsx # Security invariants & SSRF boundary tester
│   ├── App.tsx                  # Root tab router and dashboard state loader
│   ├── index.css                # Tailwind CSS v4 entry and scrollbar styling
│   ├── main.tsx                 # React DOM bootstrap
│   └── types.ts                 # Shared TypeScript interfaces
├── server.ts                    # Express server, .agent/ REST API, and Vite dev/prod middleware
├── index.html                   # SPA HTML entry point
├── metadata.json                # AI Studio applet metadata
├── package.json                 # npm scripts and dependencies
├── tsconfig.json                # TypeScript configuration
├── vite.config.ts               # Vite + React + Tailwind configuration (port 3000)
└── .env.example                 # Environment variable template
```

---

## Getting Started

### Prerequisites

- **Node.js 22+** and **npm**
- *(Optional)* **Python 3.11+** if you also want to run the native CLI tools under `.agent/tools/`

### Installation

```bash
npm install
```

### Environment Variables

Copy `.env.example` to `.env` if customizing runtime values:

```bash
cp .env.example .env
```

| Variable | Default | Description |
| :--- | :--- | :--- |
| `PORT` | `3000` | HTTP server port (bound to `0.0.0.0`) |
| `NODE_ENV` | `development` | `development` serves via Vite middleware; `production` serves `dist/` |
| `GEMINI_API_KEY` | *(optional)* | Reserved for server-side Gemini API integrations |

### Development

Starts the Express API server with Vite HMR/middleware on `http://0.0.0.0:3000`:

```bash
npm run dev
```

### Typecheck & Build

```bash
npm run lint     # Runs tsc --noEmit
npm run build    # Builds frontend assets into dist/
```

### Production

```bash
npm run build
npm start
```

### Python CLI Tools (Optional)

You can still run the portable brain CLI directly from the repository root:

```bash
python3 .agent/tools/show.py
python3 .agent/tools/recall.py "merge conflict resolution"
python3 .agent/tools/list_candidates.py
```

---

## API Reference

All endpoints are served from `server.ts` under `/api/*`:

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/dashboard` | Aggregated episodic, lesson, candidate, skill, and 14-day activity stats |
| `GET` | `/api/candidates` | Paginated candidates (`status`, `search`, `page`, `limit`) |
| `POST` | `/api/candidates/:id/graduate` | Graduate a candidate with `rationale` and `reviewer` |
| `POST` | `/api/candidates/:id/reject` | Reject a candidate with `reason` and `reviewer` |
| `GET` | `/api/lessons` | Deduplicated semantic lessons (`status`, `search`, `page`, `limit`) |
| `POST` | `/api/lessons/learn` | Stage and auto-graduate a new lesson (`claim`, `rationale`, `conditions`, `category`) |
| `GET` | `/api/recall?q=...` | Keyword & condition-weighted intent recall against `lessons.jsonl` |
| `GET` | `/api/episodic` | Paginated episodic log entries (`result`, `search`, `page`, `limit`) |
| `POST` | `/api/episodic/reflect` | Record a new episodic reflection (`skill`, `action`, `result`, `detail`, `reflection`) |
| `GET` | `/api/skills` | List skills from `.agent/skills/` merged with `_manifest.jsonl` metadata |
| `GET` | `/api/documents` | Index of core, personal, semantic, and working Markdown documents |
| `GET` | `/api/documents/read?path=...` | Read a document within the repository root (blocks path traversal) |
| `GET` | `/api/security-invariants` | Return the 5 OramaSys v2 security invariants and CI pipeline reference |

---

## Runtime & Persistence Behavior

- **Disk Reads:** On startup and API requests, `server.ts` reads directly from `.agent/memory/` and `.agent/skills/`.
- **In-Memory Session Mutations:** Actions performed in the web UI (graduating/rejecting candidates, teaching new lessons via `/api/lessons/learn`, and logging reflections via `/api/episodic/reflect`) are stored in in-memory runtime collections (`candidateOverrides`, `newlyCreatedLessons`, `newlyCreatedEpisodics`) for the active server session without mutating tracked JSONL files on disk.
- To persist permanent memory changes to the repository, use the `.agent/tools/` Python CLI scripts (`graduate.py`, `learn.py`, `memory_reflect.py`) so `render_lessons.py` and `path_hygiene.py` sanitization gates run as designed.

---

## Security Invariants

Per `.agent/AGENTS.md` (OramaSys v2 Security Invariant Enforcement Protocol), all integrations and tooling adhere to five core invariants:

1. **SSRF Safety Boundary:** URL inputs must pass through `endpoint_policy_core`; raw `urlparse()` in production paths is forbidden, and private/loopback/metadata IPs are blocked deterministically.
2. **Auth Safety Boundary:** Control plane tokens must be created with `0600` permissions via secure primitives and must never appear in logs, HTML, or UI output.
3. **Transport Identity Integrity:** URL schemes (`http`/`https`) must be preserved end-to-end without implicit downgrades.
4. **Rendering Safety:** External inputs must be properly escaped before rendering.
5. **Cross-Repo Consistency:** `orama-system` and `Perpetua-Tools` must enforce identical SSRF, auth, and transport rules.
