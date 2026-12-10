import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ROOT_DIR = process.cwd();
const AGENT_DIR = path.join(ROOT_DIR, '.agent');
const CANDIDATES_GRAD_DIR = path.join(AGENT_DIR, 'memory', 'candidates', 'graduated');
const CANDIDATES_REJ_DIR = path.join(AGENT_DIR, 'memory', 'candidates', 'rejected');
const CANDIDATES_DIR = path.join(AGENT_DIR, 'memory', 'candidates');
const LESSONS_FILE = path.join(AGENT_DIR, 'memory', 'semantic', 'lessons.jsonl');
const LESSONS_MD_FILE = path.join(AGENT_DIR, 'memory', 'semantic', 'LESSONS.md');
const EPISODIC_FILE = path.join(AGENT_DIR, 'memory', 'episodic', 'AGENT_LEARNINGS.jsonl');
const SKILLS_MANIFEST = path.join(AGENT_DIR, 'skills', '_manifest.jsonl');
const PREFERENCES_FILE = path.join(AGENT_DIR, 'memory', 'personal', 'PREFERENCES.md');

// Helper to safely read JSONL
function readJsonlFile<T>(filePath: string): T[] {
  if (!fs.existsSync(filePath)) return [];
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const lines = content.split('\n');
    const items: T[] = [];
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      try {
        items.push(JSON.parse(trimmed));
      } catch (err) {
        // Skip malformed row
      }
    }
    return items;
  } catch (err) {
    console.error(`Error reading ${filePath}:`, err);
    return [];
  }
}

// In-memory runtime overrides for staged/modified candidates during applet lifecycle
const candidateOverrides = new Map<string, any>();
const newlyCreatedLessons: any[] = [];
const newlyCreatedEpisodics: any[] = [];

// Helper to get all candidates
function getAllCandidates() {
  const result: any[] = [];
  const seenIds = new Set<string>();

  // Check staged candidates in CANDIDATES_DIR
  if (fs.existsSync(CANDIDATES_DIR)) {
    const files = fs.readdirSync(CANDIDATES_DIR);
    for (const file of files) {
      if (file.endsWith('.json')) {
        try {
          const filePath = path.join(CANDIDATES_DIR, file);
          const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
          if (data && data.id) {
            seenIds.add(data.id);
            result.push(candidateOverrides.get(data.id) || { ...data, status: data.status || 'staged' });
          }
        } catch (e) {}
      }
    }
  }

  // Check graduated candidates
  if (fs.existsSync(CANDIDATES_GRAD_DIR)) {
    const files = fs.readdirSync(CANDIDATES_GRAD_DIR);
    for (const file of files) {
      if (file.endsWith('.json')) {
        try {
          const filePath = path.join(CANDIDATES_GRAD_DIR, file);
          const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
          if (data && data.id) {
            seenIds.add(data.id);
            result.push(candidateOverrides.get(data.id) || { ...data, status: data.status || 'accepted' });
          }
        } catch (e) {}
      }
    }
  }

  // Check rejected candidates
  if (fs.existsSync(CANDIDATES_REJ_DIR)) {
    const files = fs.readdirSync(CANDIDATES_REJ_DIR);
    for (const file of files) {
      if (file.endsWith('.json')) {
        try {
          const filePath = path.join(CANDIDATES_REJ_DIR, file);
          const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
          if (data && data.id) {
            seenIds.add(data.id);
            result.push(candidateOverrides.get(data.id) || { ...data, status: data.status || 'rejected' });
          }
        } catch (e) {}
      }
    }
  }

  // Apply overrides for any candidates not on disk
  for (const [id, val] of candidateOverrides.entries()) {
    if (!seenIds.has(id)) {
      result.unshift(val);
    }
  }

  return result;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // 1. Dashboard summary stats
  app.get('/api/dashboard', (req: Request, res: Response) => {
    try {
      const episodics = [...readJsonlFile<any>(EPISODIC_FILE), ...newlyCreatedEpisodics];
      const lessons = [...readJsonlFile<any>(LESSONS_FILE), ...newlyCreatedLessons];
      const candidates = getAllCandidates();

      // Calculate failures in last 14 days
      const now = new Date();
      const fourteenDaysAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
      let failures14d = 0;
      let latestEpisodicTime = '';

      // Daily counts for activity sparkline
      const dailyBuckets: Record<string, number> = {};
      for (let i = 13; i >= 0; i--) {
        const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
        dailyBuckets[d.toISOString().split('T')[0]] = 0;
      }

      for (const ep of episodics) {
        if (ep.timestamp) {
          if (!latestEpisodicTime || ep.timestamp > latestEpisodicTime) {
            latestEpisodicTime = ep.timestamp;
          }
          const epDate = new Date(ep.timestamp);
          if (!isNaN(epDate.getTime())) {
            const dateStr = epDate.toISOString().split('T')[0];
            if (dateStr in dailyBuckets) {
              dailyBuckets[dateStr]++;
            }
            if (ep.result === 'failure' && epDate >= fourteenDaysAgo) {
              failures14d++;
            }
          }
        }
      }

      // Deduplicate lessons by latest status
      const latestLessonMap = new Map<string, any>();
      for (const l of lessons) {
        if (l && l.id) {
          latestLessonMap.set(l.id, l);
        }
      }
      let acceptedCount = 0;
      let provisionalCount = 0;
      for (const l of latestLessonMap.values()) {
        if (l.status === 'accepted' || l.status === 'legacy') acceptedCount++;
        else if (l.status === 'provisional') provisionalCount++;
      }

      // Candidate counts
      let stagedCount = 0;
      let graduatedCount = 0;
      let rejectedCount = 0;
      for (const c of candidates) {
        if (c.status === 'staged' || c.status === 'provisional') stagedCount++;
        else if (c.status === 'accepted' || c.status === 'graduated') graduatedCount++;
        else if (c.status === 'rejected') rejectedCount++;
      }

      // Skills count
      const skillManifest = readJsonlFile<any>(SKILLS_MANIFEST);
      const skillsDir = path.join(AGENT_DIR, 'skills');
      let skillFolders: string[] = [];
      if (fs.existsSync(skillsDir)) {
        skillFolders = fs.readdirSync(skillsDir).filter(f => {
          return !f.startsWith('_') && fs.statSync(path.join(skillsDir, f)).isDirectory();
        });
      }

      res.json({
        episodic: {
          count: episodics.length,
          failures14d,
          latest: latestEpisodicTime || '2026-10-05T12:00:00Z',
          dailyActivity: Object.entries(dailyBuckets).map(([date, count]) => ({ date, count })),
        },
        lessons: {
          total: latestLessonMap.size,
          accepted: acceptedCount,
          provisional: provisionalCount,
        },
        candidates: {
          total: candidates.length,
          staged: stagedCount,
          graduated: graduatedCount,
          rejected: rejectedCount,
        },
        skills: {
          manifestCount: skillManifest.length,
          folderCount: skillFolders.length,
          names: skillFolders.length > 0 ? skillFolders : skillManifest.map((s: any) => s.name || s.id),
        },
        system: {
          version: '2.4.0',
          repo: 'Perpetua-Tools',
          mesh: 'AlphaClaw (L1) ↔ Perpetua-Tools (L2) ↔ OramaSys (L3)',
          invariants: 5,
        }
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // 2. Candidates list with filter & search
  app.get('/api/candidates', (req: Request, res: Response) => {
    try {
      const statusFilter = (req.query.status as string) || 'all';
      const search = (req.query.search as string || '').toLowerCase().trim();
      const page = parseInt(req.query.page as string || '1', 10);
      const limit = parseInt(req.query.limit as string || '20', 10);

      let candidates = getAllCandidates();

      if (statusFilter !== 'all') {
        candidates = candidates.filter(c => {
          if (statusFilter === 'staged') return c.status === 'staged' || c.status === 'provisional';
          if (statusFilter === 'graduated') return c.status === 'accepted' || c.status === 'graduated';
          if (statusFilter === 'rejected') return c.status === 'rejected';
          return c.status === statusFilter;
        });
      }

      if (search) {
        candidates = candidates.filter(c => {
          const claim = (c.claim || '').toLowerCase();
          const rationale = (c.rationale || '').toLowerCase();
          const id = (c.id || '').toLowerCase();
          const conditions = (c.conditions || []).join(' ').toLowerCase();
          return claim.includes(search) || rationale.includes(search) || id.includes(search) || conditions.includes(search);
        });
      }

      // Sort by staged_at or accepted_at descending
      candidates.sort((a, b) => {
        const timeA = a.accepted_at || a.staged_at || '';
        const timeB = b.accepted_at || b.staged_at || '';
        return timeB.localeCompare(timeA);
      });

      const total = candidates.length;
      const startIndex = (page - 1) * limit;
      const paginated = candidates.slice(startIndex, startIndex + limit);

      res.json({
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        candidates: paginated,
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // 3. Graduate candidate
  app.post('/api/candidates/:id/graduate', (req: Request, res: Response) => {
    try {
      const id = String(req.params.id);
      const { rationale, reviewer = 'web-operator' } = req.body;
      const candidates = getAllCandidates();
      const existing = candidates.find(c => c.id === id);

      const updated = {
        ...(existing || { id, claim: 'Candidate ' + id, conditions: [] }),
        status: 'accepted',
        accepted_at: new Date().toISOString(),
        reviewer,
        rationale: rationale || existing?.rationale || 'Accepted via Perpetua Tools Web Studio',
        decisions: [
          ...(existing?.decisions || []),
          {
            ts: new Date().toISOString(),
            action: 'graduated',
            reviewer,
            notes: rationale || 'Graduated from Web Review Queue'
          }
        ]
      };

      candidateOverrides.set(id, updated);

      // Also create a graduated lesson entry
      const lessonEntry = {
        id: `lesson_${id}`,
        claim: updated.claim,
        conditions: updated.conditions || [],
        evidence_ids: updated.evidence_ids || [new Date().toISOString()],
        status: 'accepted',
        accepted_at: updated.accepted_at,
        reviewer,
        rationale: updated.rationale,
        cluster_size: updated.cluster_size || 1,
        canonical_salience: updated.canonical_salience || 8.0,
        confidence: 0.85,
        source_candidate: id
      };
      newlyCreatedLessons.push(lessonEntry);

      res.json({ success: true, candidate: updated, lesson: lessonEntry });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // 4. Reject candidate
  app.post('/api/candidates/:id/reject', (req: Request, res: Response) => {
    try {
      const id = String(req.params.id);
      const { reason, reviewer = 'web-operator' } = req.body;
      const candidates = getAllCandidates();
      const existing = candidates.find(c => c.id === id);

      const updated = {
        ...(existing || { id, claim: 'Candidate ' + id, conditions: [] }),
        status: 'rejected',
        rejected_at: new Date().toISOString(),
        reviewer,
        rejection_reason: reason || 'Rejected via Perpetua Tools Web Studio',
        decisions: [
          ...(existing?.decisions || []),
          {
            ts: new Date().toISOString(),
            action: 'rejected',
            reviewer,
            notes: reason || 'Rejected from Web Review Queue'
          }
        ]
      };

      candidateOverrides.set(id, updated);
      res.json({ success: true, candidate: updated });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // 5. Lessons list & search
  app.get('/api/lessons', (req: Request, res: Response) => {
    try {
      const search = (req.query.search as string || '').toLowerCase().trim();
      const page = parseInt(req.query.page as string || '1', 10);
      const limit = parseInt(req.query.limit as string || '25', 10);
      const statusFilter = (req.query.status as string) || 'all';

      const fileLessons = readJsonlFile<any>(LESSONS_FILE);
      const allLessons = [...fileLessons, ...newlyCreatedLessons];

      // Dedup by latest id
      const lessonMap = new Map<string, any>();
      for (const l of allLessons) {
        if (l && l.id) {
          lessonMap.set(l.id, l);
        }
      }

      let lessons = Array.from(lessonMap.values());

      if (statusFilter !== 'all') {
        lessons = lessons.filter(l => l.status === statusFilter);
      }

      if (search) {
        lessons = lessons.filter(l => {
          const claim = (l.claim || '').toLowerCase();
          const rationale = (l.rationale || '').toLowerCase();
          const conditions = (l.conditions || []).join(' ').toLowerCase();
          const id = (l.id || '').toLowerCase();
          return claim.includes(search) || rationale.includes(search) || conditions.includes(search) || id.includes(search);
        });
      }

      // Sort newest accepted first
      lessons.sort((a, b) => {
        const timeA = a.accepted_at || '';
        const timeB = b.accepted_at || '';
        return timeB.localeCompare(timeA);
      });

      const total = lessons.length;
      const startIndex = (page - 1) * limit;
      const paginated = lessons.slice(startIndex, startIndex + limit);

      res.json({
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        lessons: paginated,
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // 6. Teach Agent a New Lesson (learn.py)
  app.post('/api/lessons/learn', (req: Request, res: Response) => {
    try {
      const { claim, rationale, conditions = [], category = 'manual' } = req.body;
      if (!claim || !claim.trim()) {
        return res.status(400).json({ error: 'Claim is required' });
      }

      const randomSuffix = Math.random().toString(16).substring(2, 14);
      const candidateId = `${randomSuffix}`;
      const lessonId = `lesson_${randomSuffix}`;
      const nowIso = new Date().toISOString();

      const conditionList = Array.isArray(conditions)
        ? conditions
        : String(conditions).split(/[\s,]+/).filter(Boolean);

      const newCandidate = {
        id: candidateId,
        key: `${category}_${randomSuffix.slice(0, 6)}`,
        name: `${category}_${randomSuffix.slice(0, 6)}`,
        claim: claim.trim(),
        conditions: conditionList,
        evidence_ids: [nowIso],
        cluster_size: 1,
        canonical_salience: 8.0,
        staged_at: nowIso,
        status: 'accepted',
        accepted_at: nowIso,
        reviewer: 'learn.py (web)',
        rationale: rationale?.trim() || 'Learned via Perpetua Tools Web Studio',
        decisions: [
          { ts: nowIso, action: 'staged', reviewer: 'learn.py (web)' },
          { ts: nowIso, action: 'graduated', reviewer: 'learn.py (web)', notes: rationale }
        ]
      };

      const newLesson = {
        id: lessonId,
        claim: claim.trim(),
        conditions: conditionList,
        evidence_ids: [nowIso],
        status: 'accepted',
        accepted_at: nowIso,
        reviewer: 'learn.py (web)',
        rationale: rationale?.trim() || 'Learned via Perpetua Tools Web Studio',
        cluster_size: 1,
        canonical_salience: 8.0,
        confidence: 0.9,
        support_count: 1,
        contradiction_count: 0,
        source_candidate: candidateId
      };

      candidateOverrides.set(candidateId, newCandidate);
      newlyCreatedLessons.push(newLesson);

      // Log episodic memory entry
      newlyCreatedEpisodics.push({
        timestamp: nowIso,
        skill: 'perpetua-learning',
        action: 'graduate-new-lesson',
        result: 'success',
        detail: `Learned new lesson: ${claim.substring(0, 100)}...`,
        importance: 8,
        confidence: 0.95
      });

      res.json({ success: true, lesson: newLesson, candidate: newCandidate });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // 7. Recall intent search (recall.py)
  app.get('/api/recall', (req: Request, res: Response) => {
    try {
      const query = (req.query.q as string || '').toLowerCase().trim();
      if (!query) {
        return res.json({ query: '', results: [] });
      }

      const fileLessons = readJsonlFile<any>(LESSONS_FILE);
      const allLessons = [...fileLessons, ...newlyCreatedLessons];
      const queryTerms = query.split(/\s+/).filter(t => t.length > 1);

      const scored = allLessons.map(lesson => {
        let score = 0;
        const claim = (lesson.claim || '').toLowerCase();
        const rationale = (lesson.rationale || '').toLowerCase();
        const conditions = (lesson.conditions || []).map((c: string) => c.toLowerCase());

        // Exact query substring match in claim
        if (claim.includes(query)) score += 50;
        if (rationale.includes(query)) score += 20;

        for (const term of queryTerms) {
          if (conditions.includes(term)) score += 15;
          if (claim.includes(term)) score += 8;
          if (rationale.includes(term)) score += 3;
        }

        return { ...lesson, score };
      });

      const matched = scored
        .filter(s => s.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 15);

      res.json({ query, totalMatched: matched.length, results: matched });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // 8. Episodic Experience Log (AGENT_LEARNINGS.jsonl)
  app.get('/api/episodic', (req: Request, res: Response) => {
    try {
      const fileEpisodics = readJsonlFile<any>(EPISODIC_FILE);
      const allEpisodics = [...newlyCreatedEpisodics, ...fileEpisodics];
      const resultFilter = (req.query.result as string) || 'all';
      const search = (req.query.search as string || '').toLowerCase().trim();
      const limit = parseInt(req.query.limit as string || '30', 10);
      const page = parseInt(req.query.page as string || '1', 10);

      let filtered = allEpisodics;

      if (resultFilter !== 'all') {
        filtered = filtered.filter(e => e.result === resultFilter);
      }

      if (search) {
        filtered = filtered.filter(e => {
          const detail = (e.detail || '').toLowerCase();
          const action = (e.action || '').toLowerCase();
          const skill = (e.skill || '').toLowerCase();
          const reflection = (e.reflection || '').toLowerCase();
          return detail.includes(search) || action.includes(search) || skill.includes(search) || reflection.includes(search);
        });
      }

      const total = filtered.length;
      const startIndex = (page - 1) * limit;
      const paginated = filtered.slice(startIndex, startIndex + limit);

      res.json({
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        entries: paginated,
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // 9. Log episodic reflection (memory_reflect.py)
  app.post('/api/episodic/reflect', (req: Request, res: Response) => {
    try {
      const { skill, action, result = 'success', detail, reflection, importance = 7, pain_score = 1 } = req.body;
      if (!skill || !action) {
        return res.status(400).json({ error: 'Skill and action are required' });
      }

      const entry = {
        timestamp: new Date().toISOString(),
        skill: skill.trim(),
        action: action.trim(),
        result,
        detail: detail || '',
        reflection: reflection || '',
        importance: Number(importance),
        pain_score: Number(pain_score),
        confidence: 0.9,
      };

      newlyCreatedEpisodics.unshift(entry);
      res.json({ success: true, entry });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // 10. Skills catalog
  app.get('/api/skills', (req: Request, res: Response) => {
    try {
      const skillManifest = readJsonlFile<any>(SKILLS_MANIFEST);
      const manifestMap = new Map<string, any>();
      for (const item of skillManifest) {
        if (item.name) manifestMap.set(item.name, item);
      }

      const skillsDir = path.join(AGENT_DIR, 'skills');
      const skills: any[] = [];

      if (fs.existsSync(skillsDir)) {
        const dirs = fs.readdirSync(skillsDir);
        for (const dir of dirs) {
          if (dir.startsWith('_')) continue;
          const skillPath = path.join(skillsDir, dir);
          if (fs.statSync(skillPath).isDirectory()) {
            const skillMdPath = path.join(skillPath, 'SKILL.md');
            let content = '';
            let description = '';
            if (fs.existsSync(skillMdPath)) {
              content = fs.readFileSync(skillMdPath, 'utf-8');
              const match = content.match(/description:\s*"([^"]+)"|description:\s*([^\n]+)/i);
              if (match) description = match[1] || match[2] || '';
            }

            const manifestInfo = manifestMap.get(dir);
            skills.push({
              name: dir,
              path: `.agent/skills/${dir}/SKILL.md`,
              description: description || manifestInfo?.description || 'OramaSys / Perpetua specialized skill module',
              hasKnowledge: fs.existsSync(path.join(skillPath, 'KNOWLEDGE.md')),
              hasStore: fs.existsSync(path.join(skillPath, 'store.py')),
              contentSummary: content.slice(0, 300) + '...',
              fullContent: content,
            });
          }
        }
      }

      res.json({ total: skills.length, skills });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // 11. Documents and Knowledge Reader
  app.get('/api/documents', (req: Request, res: Response) => {
    try {
      const docs: { id: string; name: string; category: string; path: string }[] = [];

      // Add AGENTS.md
      docs.push({ id: 'agents-md', name: 'AGENTS.md (Architecture & Protocol)', category: 'Core', path: '.agent/AGENTS.md' });

      // Add preferences
      if (fs.existsSync(PREFERENCES_FILE)) {
        docs.push({ id: 'preferences', name: 'PREFERENCES.md (User Conventions)', category: 'Personal', path: '.agent/memory/personal/PREFERENCES.md' });
      }

      // Add semantic docs
      const semanticDir = path.join(AGENT_DIR, 'memory', 'semantic');
      if (fs.existsSync(semanticDir)) {
        for (const file of fs.readdirSync(semanticDir)) {
          if (file.endsWith('.md')) {
            docs.push({
              id: `semantic_${file}`,
              name: file.replace('.md', '').replace(/_/g, ' '),
              category: 'Semantic Memory',
              path: `.agent/memory/semantic/${file}`
            });
          }
        }
      }

      // Add working memory docs
      const workingDir = path.join(AGENT_DIR, 'memory', 'working');
      if (fs.existsSync(workingDir)) {
        for (const file of fs.readdirSync(workingDir).slice(0, 20)) {
          if (file.endsWith('.md')) {
            docs.push({
              id: `working_${file}`,
              name: file.replace('.md', '').replace(/_/g, ' '),
              category: 'Working Memory',
              path: `.agent/memory/working/${file}`
            });
          }
        }
      }

      res.json({ docs });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // 12. Read specific document content
  app.get('/api/documents/read', (req: Request, res: Response) => {
    try {
      const docPath = req.query.path as string;
      if (!docPath) return res.status(400).json({ error: 'Path is required' });

      // Sanitize path to prevent directory traversal
      const resolved = path.resolve(ROOT_DIR, docPath);
      if (!resolved.startsWith(ROOT_DIR)) {
        return res.status(403).json({ error: 'Access denied outside repo' });
      }

      if (!fs.existsSync(resolved)) {
        return res.status(404).json({ error: 'Document not found' });
      }

      const content = fs.readFileSync(resolved, 'utf-8');
      res.json({ path: docPath, content });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // 13. Security Invariants info (authoritative contract from AGENTS.md)
  app.get('/api/security-invariants', (req: Request, res: Response) => {
    res.json({
      invariants: [
        {
          id: 1,
          name: 'SSRF Safety Boundary',
          policy: 'All URL inputs MUST pass through endpoint_policy_core; raw urlparse() usage is forbidden; private, loopback, and cloud metadata IPs blocked deterministically.',
          status: 'ENFORCED',
          level: 'HARD BLOCK'
        },
        {
          id: 2,
          name: 'Auth Safety Boundary',
          policy: 'Control plane tokens MUST be written using secure file primitives only with 0600 permissions at creation time; no token material in logs, HTML, or UI.',
          status: 'ENFORCED',
          level: 'HARD BLOCK'
        },
        {
          id: 3,
          name: 'Transport Identity Integrity',
          policy: 'URL scheme (http/https) MUST be preserved end-to-end; reconstruction layers MUST NOT hardcode transport schemes or perform implicit downgrades.',
          status: 'ENFORCED',
          level: 'HARD BLOCK'
        },
        {
          id: 4,
          name: 'Rendering Safety',
          policy: 'All external inputs MUST be HTML escaped before rendering; no raw event or model metadata may reach UI layers without sanitization.',
          status: 'ENFORCED',
          level: 'HARD BLOCK'
        },
        {
          id: 5,
          name: 'Cross-Repo Consistency',
          policy: 'Orama-system and Perpetua-Tools MUST implement identical security rules; divergence in SSRF, auth, or transport logic is strictly forbidden.',
          status: 'ENFORCED',
          level: 'CI HARD GATE'
        }
      ],
      ciBinding: '.github/workflows/security-invariant-enforcer.yml',
      architecture: 'OramaSys v2 Security Architecture'
    });
  });

  // Vite Integration
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true, host: '0.0.0.0' },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Perpetua-Tools] Agent Studio running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
