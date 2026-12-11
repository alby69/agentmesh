import express, { Request, Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type {
  A2ABusMessage,
  AgentNode,
  McpToolSpec,
  MeshWorkspaceApp,
  OrchestratorRun,
  OtelSpan,
  SuperstepCheckpoint,
} from './src/types/mesh.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const HOST = '0.0.0.0';

const uid = (prefix: string) =>
  `${prefix}-${Math.random().toString(36).slice(2, 8)}`;

const nowIso = () => new Date().toISOString();

// In-memory State Manager (PostgreSQL Checkpointing & Redis Bus blueprint)
const agentsStore: AgentNode[] = [
  {
    id: 'mini-hr-onboarding',
    name: 'Google Minis · HR Knowledge Sidekick',
    provider: 'google',
    type: 'google_minis',
    role: 'Workspace_Delegator',
    protocol: 'A2A + Google Workspace API',
    capabilities: ['drive_read', 'gmail_send', 'wiki_forge_ingest'],
    sandbox: 'isolated_context',
    scope: 'isolated_workspace_folder_hr',
    status: 'online',
    lastHeartbeat: nowIso(),
    description:
      'Operates strictly inside isolated Google Workspace contexts to index Drive folders, draft contextual emails, and ingest structured knowledge into Wiki-Forge.',
  },
  {
    id: 'dot-project-tracker',
    name: 'OpenAI Dots · Persistent Project Planner',
    provider: 'openai',
    type: 'openai_dots',
    role: 'Persistent_Planner',
    protocol: 'A2A + Codex CLI Hook',
    capabilities: ['codex_cli', 'persistent_memory', 'roadmap_audit'],
    sandbox: 'cloud_container',
    schedule: 'cron(0 9 * * *)',
    status: 'online',
    lastHeartbeat: nowIso(),
    description:
      'Always-on autonomous planner running in a persistent cloud workspace with native Codex CLI hooks for long-horizon code and project tracking.',
  },
  {
    id: 'muse-personal-assistant',
    name: 'Meta Muse · Proactive Coordinator',
    provider: 'meta',
    type: 'meta_muse',
    role: 'Personal_Coordinator',
    protocol: 'A2A + Proactive Webhooks',
    capabilities: ['calendar_write', 'notification_proactive', 'task_mediation'],
    sandbox: 'oauth_scoped',
    status: 'online',
    lastHeartbeat: nowIso(),
    description:
      '24/7 proactive personal coordinator mediating user priorities, calendar schedules, and background cross-app mesh tasks.',
  },
  {
    id: 'grokbot-legacy-scraper',
    name: 'xAI Grokbot · Computer-Use Executor',
    provider: 'xai',
    type: 'xai_grokbot',
    role: 'Computer_Use_Executor',
    protocol: 'MCP + Headless Browser API',
    capabilities: ['browser_automation', 'terminal_exec', 'legacy_portal_login'],
    sandbox: 'wasm_strict',
    status: 'online',
    lastHeartbeat: nowIso(),
    description:
      'Persistent GUI/computer-use executor sandboxed under strict WASM isolation to authenticate into legacy enterprise portals and extract structured records.',
  },
  {
    id: 'c64-studio-orchestrator',
    name: 'C64 Studio · Deterministic Build Pipeline',
    provider: 'agentmesh',
    type: 'c64_studio_agents',
    role: 'Deterministic_Toolchain',
    protocol: 'MCP + c64forge CLI',
    capabilities: ['manifest_validate', 'c64_assemble', 'export_d64'],
    sandbox: 'deterministic_cli',
    status: 'online',
    lastHeartbeat: nowIso(),
    description:
      'Coordinates Game Designer, Manifest Agent, Asset Scout, and QA Agent against c64-manifest.schema.json with deterministic c64forge assembly.',
  },
];

const mcpTools: McpToolSpec[] = [
  {
    name: 'legacy_portal_login',
    endpoint: 'mcp://internal/portal',
    providerAgentType: 'xai_grokbot',
    sandboxRequired: 'wasm_strict',
    requiresHitlApproval: false,
    description:
      'Headless browser session inside WASM sandbox for authenticated data extraction from legacy HR/ERP portals.',
    schemaSummary: '{ portalUrl: string, targetTable: string, readOnly: boolean }',
  },
  {
    name: 'wiki_forge_ingest',
    endpoint: 'mcp://internal/wiki-forge',
    providerAgentType: 'google_minis',
    sandboxRequired: 'isolated_context',
    requiresHitlApproval: true,
    description:
      'Transforms extracted records into Markdown knowledge pages and commits them to Wiki-Forge with provenance tags.',
    schemaSummary: '{ spaceKey: string, title: string, markdownBody: string, sourceCid: string }',
  },
  {
    name: 'codex_cli_exec',
    endpoint: 'mcp://internal/codex-cli',
    providerAgentType: 'openai_dots',
    sandboxRequired: 'cloud_container',
    requiresHitlApproval: false,
    description:
      'Runs persistent repository checks, test suites, and technical report synthesis via Codex CLI hooks.',
    schemaSummary: '{ repoPath: string, command: string, checkpointRef: string }',
  },
  {
    name: 'workspace_calendar_sync',
    endpoint: 'mcp://internal/workspace',
    providerAgentType: 'meta_muse',
    sandboxRequired: 'oauth_scoped',
    requiresHitlApproval: true,
    description:
      'Schedules milestone briefings and sends proactive stakeholder notifications across connected messaging channels.',
    schemaSummary: '{ recipients: string[], summary: string, windowIso: string }',
  },
  {
    name: 'c64forge_assemble',
    endpoint: 'mcp://internal/c64forge',
    providerAgentType: 'c64_studio_agents',
    sandboxRequired: 'deterministic_cli',
    requiresHitlApproval: true,
    description:
      'Validates c64-manifest.schema.json, compiles 6502 assembly, and packages a verified .d64 disk image.',
    schemaSummary: '{ manifestPath: string, targetFormat: "prg" | "d64" }',
  },
];

const workspaceApps: MeshWorkspaceApp[] = [
  {
    id: 'newsletter-filter',
    name: 'Newsletter Filter',
    stack: 'FastAPI + HTMX + SQLite WAL',
    agentClass: 'FilterAgent',
    description: 'Extracts and semantically scores articles from RSS feeds and IMAP mailboxes.',
    capabilities: ['rss.scan', 'imap.ingest', 'semantic.score'],
    status: 'active',
  },
  {
    id: 'podcast-generator',
    name: 'Podcast Generator',
    stack: 'FastAPI + Nostr + IPFS + TTS',
    agentClass: 'ContentAgent / NetworkAgent',
    description: 'Converts curated newsletters into multi-speaker Italian podcasts pinned on IPFS.',
    capabilities: ['tts.synthesize', 'ipfs.pin', 'nostr.publish'],
    status: 'active',
  },
  {
    id: 'econnet',
    name: 'EconNet ABM Simulator',
    stack: 'FastAPI + RL + Graeberian Modes',
    agentClass: 'DQNConsumer / ProducerAgent',
    description: 'Agent-based economic simulation exploring multi-good markets and care economies.',
    capabilities: ['sim.tick', 'dqn.train', 'market.equilibrium'],
    status: 'active',
  },
  {
    id: 'erpseed-agent',
    name: 'ERPSeed Sovereign Agent',
    stack: 'FastAPI + FatturaPA 1.2 + IPFS Vault',
    agentClass: 'ERPSeedAgent + 10 Sub-agents',
    description: 'Enterprise low-code SysModel engine with FatturaPA XML synthesis and Nostr A2A sync.',
    capabilities: ['erp.fattura.xml', 'erp.sysmodel.crud', 'vault.archive'],
    status: 'active',
  },
  {
    id: 'c64-studio-agents',
    name: 'C64 Studio Agents',
    stack: 'REST + SSE + c64forge MCP',
    agentClass: 'GameDesigner / QA / Release',
    description: 'Declarative YAML agents generating validated Commodore 64 games via c64forge tools.',
    capabilities: ['c64.manifest.validate', 'c64.assemble', 'c64.export_d64'],
    status: 'blueprint',
  },
  {
    id: 'motedico',
    name: 'MoTeDico Mesh',
    stack: 'FastAPI + Nostr Advisory Mesh',
    agentClass: 'AdvisoryAgent',
    description: 'Decentralized project collaboration and peer advisory synchronization.',
    capabilities: ['advisory.sync', 'peer.attest'],
    status: 'active',
  },
];

let configYaml = `mesh:
  name: "enterprise-knowledge-mesh"
  protocol: "a2a-v1.0"
  execution_model: "pregel_bsp"
  checkpoint_store: "postgres://state_manager"
  message_bus: "redis://a2a_pubsub"

agents:
  - id: "mini-hr-onboarding"
    type: "google_minis"
    role: "Workspace_Delegator"
    capabilities: ["drive_read", "gmail_send", "wiki_forge_ingest"]
    scope: "isolated_workspace_folder_hr"

  - id: "dot-project-tracker"
    type: "openai_dots"
    role: "Persistent_Planner"
    capabilities: ["codex_cli", "persistent_memory"]
    schedule: "cron(0 9 * * *)"

  - id: "muse-personal-assistant"
    type: "meta_muse"
    role: "Personal_Coordinator"
    capabilities: ["calendar_write", "notification_proactive"]

  - id: "grokbot-legacy-scraper"
    type: "xai_grokbot"
    role: "Computer_Use_Executor"
    capabilities: ["browser_automation", "terminal_exec"]
    sandbox: "wasm_strict"

  - id: "c64-studio-orchestrator"
    type: "c64_studio_agents"
    role: "Deterministic_Toolchain"
    capabilities: ["manifest_validate", "c64_assemble", "export_d64"]
    contract: "packages/schemas/c64-manifest.schema.json"
`;

const runsMap = new Map<string, OrchestratorRun>();
const busMessages: A2ABusMessage[] = [];
const sseSubscribers = new Map<string, Set<Response>>();

function pushBusMessage(msg: Omit<A2ABusMessage, 'id' | 'timestamp'>) {
  const entry: A2ABusMessage = {
    id: uid('msg'),
    timestamp: nowIso(),
    ...msg,
  };
  busMessages.unshift(entry);
  if (busMessages.length > 80) busMessages.pop();
  return entry;
}

function broadcastRunUpdate(run: OrchestratorRun, eventName = 'run_update') {
  const subs = sseSubscribers.get(run.id);
  if (!subs) return;
  const payload = `event: ${eventName}\ndata: ${JSON.stringify(run)}\n\n`;
  for (const res of subs) {
    res.write(payload);
  }
}

interface WorkflowStepSpec {
  agentId: string;
  label: string;
  mcpTool?: string;
  requiresApproval?: boolean;
  riskLevel?: 'high' | 'medium';
  actionSummary: string;
  durationMs: number;
  snapshot: Record<string, string | number | boolean>;
}

function buildWorkflowPlan(presetId: string, task: string): WorkflowStepSpec[] {
  if (presetId === 'c64-game-build') {
    return [
      {
        agentId: 'dot-project-tracker',
        label: 'Superstep 0 · Manifest & Memory Layout Plan',
        durationMs: 38,
        actionSummary: 'Resolved VIC-II sprites and SID channels against c64-manifest.schema.json',
        snapshot: { schemaValid: true, freeRamBytes: 38911, targetChip: '6510' },
      },
      {
        agentId: 'c64-studio-orchestrator',
        label: 'Superstep 1 · Deterministic 6502 Assembly',
        mcpTool: 'mcp://internal/c64forge',
        durationMs: 64,
        actionSummary: 'Compiled game.asm into PRG binary via c64forge headless CLI',
        snapshot: { prgBytes: 14820, cyclesPerFrame: 18420, warnings: 0 },
      },
      {
        agentId: 'c64-studio-orchestrator',
        label: 'Superstep 2 · Release Export (.d64)',
        mcpTool: 'mcp://internal/c64forge',
        requiresApproval: true,
        riskLevel: 'medium',
        actionSummary: 'Export verified PRG + SID assets into distributable C64 disk image (export_d64)',
        durationMs: 42,
        snapshot: { artifact: 'mesh_quest_v1.d64', blocksFree: 582, readyForRelease: true },
      },
    ];
  }

  if (presetId === 'proactive-project-sync') {
    return [
      {
        agentId: 'dot-project-tracker',
        label: 'Superstep 0 · Persistent Repo & Codex Audit',
        mcpTool: 'mcp://internal/codex-cli',
        durationMs: 52,
        actionSummary: 'Scanned repository state and synthesized sprint delta report',
        snapshot: { commitsAnalyzed: 18, testPassRate: 100, openBlockers: 0 },
      },
      {
        agentId: 'muse-personal-assistant',
        label: 'Superstep 1 · Priority Mediation & Schedule Prep',
        mcpTool: 'mcp://internal/workspace',
        durationMs: 29,
        actionSummary: 'Prepared stakeholder digest and identified open calendar slot',
        snapshot: { priorityScore: 0.91, slotWindow: '10:30-11:00 UTC' },
      },
      {
        agentId: 'mini-hr-onboarding',
        label: 'Superstep 2 · Send Executive Briefing Email',
        mcpTool: 'mcp://internal/workspace',
        requiresApproval: true,
        riskLevel: 'high',
        actionSummary: 'Dispatch external briefing via gmail_send from isolated Workspace context',
        durationMs: 34,
        snapshot: { capability: 'gmail_send', recipients: 3, draftVerified: true },
      },
    ];
  }

  // Default: knowledge-ingestion (Grokbot -> Google Minis -> Wiki-Forge HITL)
  return [
    {
      agentId: 'grokbot-legacy-scraper',
      label: 'Superstep 0 · WASM Sandboxed Portal Extraction',
      mcpTool: 'mcp://internal/portal',
      durationMs: 71,
      actionSummary: `Executed browser_automation inside wasm_strict sandbox for: "${task.slice(0, 60)}"`,
      snapshot: { sandbox: 'wasm_strict', recordsExtracted: 14, hostFsAccess: false },
    },
    {
      agentId: 'mini-hr-onboarding',
      label: 'Superstep 1 · Isolated Workspace Normalization',
      durationMs: 36,
      actionSummary: 'Structured extracted HR records into Markdown with provenance CIDs',
      snapshot: { scope: 'isolated_workspace_folder_hr', normalizedDocs: 4, piiRedacted: true },
    },
    {
      agentId: 'mini-hr-onboarding',
      label: 'Superstep 2 · Commit Knowledge to Wiki-Forge',
      mcpTool: 'mcp://internal/wiki-forge',
      requiresApproval: true,
      riskLevel: 'high',
      actionSummary: 'Write 4 verified HR documentation pages to production Wiki-Forge via wiki_forge_ingest',
      durationMs: 44,
      snapshot: { targetSpace: 'HR-KB', pagesToUpsert: 4, idempotencyKey: uid('idem') },
    },
  ];
}

function makeSpan(
  traceId: string,
  parentSpanId: string | null,
  operationName: string,
  serviceName: string,
  durationMs: number,
  status: OtelSpan['status'],
  attributes: Record<string, string>
): OtelSpan {
  return {
    traceId,
    spanId: uid('span'),
    parentSpanId,
    operationName,
    serviceName,
    durationMs,
    status,
    timestamp: nowIso(),
    attributes,
  };
}

function advanceRunToNextGate(runId: string, plan: WorkflowStepSpec[]) {
  const run = runsMap.get(runId);
  if (!run) return;

  const rootSpanId = run.spans[0]?.spanId ?? null;

  const executeStep = (stepIdx: number) => {
    const current = runsMap.get(runId);
    if (!current || current.status === 'rolled_back') return;

    if (stepIdx >= plan.length) {
      current.status = 'completed';
      current.updatedAt = nowIso();
      current.outputSummary = `Completed ${plan.length} Pregel BSP supersteps with verified checkpoints and full OpenTelemetry trace.`;
      pushBusMessage({
        runId,
        sender: 'orchestrator-supervisor',
        receiver: 'mesh-control-plane',
        type: 'info',
        action: 'RUN_COMPLETED',
        summary: current.outputSummary,
      });
      broadcastRunUpdate(current);
      return;
    }

    const spec = plan[stepIdx];
    current.currentSuperstep = stepIdx;
    current.status = 'running';
    current.updatedAt = nowIso();

    if (spec.requiresApproval) {
      const checkpoint: SuperstepCheckpoint = {
        step: stepIdx,
        label: spec.label,
        agentId: spec.agentId,
        mcpTool: spec.mcpTool,
        status: 'paused_hitl',
        timestamp: nowIso(),
        stateSnapshot: spec.snapshot,
      };
      current.checkpoints.push(checkpoint);
      current.status = 'awaiting_approval';
      current.pendingApproval = {
        gateId: uid('gate'),
        agentId: spec.agentId,
        capability: spec.mcpTool ?? 'critical_write',
        mcpEndpoint: spec.mcpTool ?? 'mcp://internal/policy-gate',
        actionSummary: spec.actionSummary,
        riskLevel: spec.riskLevel ?? 'high',
        requestedAt: nowIso(),
      };
      current.spans.push(
        makeSpan(
          current.traceId,
          rootSpanId,
          spec.label,
          spec.agentId,
          spec.durationMs,
          'PAUSED',
          {
            'mcp.endpoint': spec.mcpTool ?? 'internal',
            'hitl.gate': 'awaiting_operator',
          }
        )
      );
      pushBusMessage({
        runId,
        sender: spec.agentId,
        receiver: 'human-operator',
        type: 'approval_request',
        action: 'HITL_GATE_PAUSED',
        summary: spec.actionSummary,
      });
      broadcastRunUpdate(current);
      return;
    }

    const checkpoint: SuperstepCheckpoint = {
      step: stepIdx,
      label: spec.label,
      agentId: spec.agentId,
      mcpTool: spec.mcpTool,
      status: 'completed',
      timestamp: nowIso(),
      stateSnapshot: spec.snapshot,
    };
    current.checkpoints.push(checkpoint);
    current.spans.push(
      makeSpan(
        current.traceId,
        rootSpanId,
        spec.label,
        spec.agentId,
        spec.durationMs,
        'OK',
        {
          'agent.id': spec.agentId,
          ...(spec.mcpTool ? { 'mcp.endpoint': spec.mcpTool } : {}),
        }
      )
    );
    pushBusMessage({
      runId,
      sender: 'orchestrator-supervisor',
      receiver: spec.agentId,
      type: 'task',
      action: spec.label,
      summary: spec.actionSummary,
    });
    broadcastRunUpdate(current);

    setTimeout(() => executeStep(stepIdx + 1), 650);
  };

  setTimeout(() => executeStep(run.checkpoints.length), 450);
}

const runPlans = new Map<string, WorkflowStepSpec[]>();

// Seed one initial completed example run so the console starts populated
(function seedInitialRun() {
  const traceId = `trace-${Math.random().toString(16).slice(2, 18)}`;
  const runId = 'run-demo-01';
  const rootSpan = makeSpan(
    traceId,
    null,
    'Pregel BSP Mesh Run · knowledge-ingestion',
    'orchestrator-supervisor',
    151,
    'OK',
    { 'mesh.protocol': 'a2a-v1.0', 'preset': 'knowledge-ingestion' }
  );
  const seeded: OrchestratorRun = {
    id: runId,
    presetId: 'knowledge-ingestion',
    task: 'Estrai gli ultimi report HR dal portale legacy e aggiornali su Wiki-Forge',
    status: 'completed',
    currentSuperstep: 2,
    traceId,
    createdAt: new Date(Date.now() - 180000).toISOString(),
    updatedAt: new Date(Date.now() - 170000).toISOString(),
    pendingApproval: null,
    reviewerNote: 'Verified extracted HR onboarding policy delta before Wiki-Forge commit.',
    outputSummary:
      'Completed 3 Pregel BSP supersteps with verified checkpoints and full OpenTelemetry trace.',
    checkpoints: [
      {
        step: 0,
        label: 'Superstep 0 · WASM Sandboxed Portal Extraction',
        agentId: 'grokbot-legacy-scraper',
        mcpTool: 'mcp://internal/portal',
        status: 'completed',
        timestamp: new Date(Date.now() - 178000).toISOString(),
        stateSnapshot: { sandbox: 'wasm_strict', recordsExtracted: 14, hostFsAccess: false },
      },
      {
        step: 1,
        label: 'Superstep 1 · Isolated Workspace Normalization',
        agentId: 'mini-hr-onboarding',
        status: 'completed',
        timestamp: new Date(Date.now() - 174000).toISOString(),
        stateSnapshot: { scope: 'isolated_workspace_folder_hr', normalizedDocs: 4, piiRedacted: true },
      },
      {
        step: 2,
        label: 'Superstep 2 · Commit Knowledge to Wiki-Forge',
        agentId: 'mini-hr-onboarding',
        mcpTool: 'mcp://internal/wiki-forge',
        status: 'completed',
        timestamp: new Date(Date.now() - 170000).toISOString(),
        stateSnapshot: { targetSpace: 'HR-KB', pagesToUpsert: 4, approvedBy: 'operator' },
      },
    ],
    spans: [
      rootSpan,
      makeSpan(traceId, rootSpan.spanId, 'Superstep 0 · WASM Sandboxed Portal Extraction', 'grokbot-legacy-scraper', 71, 'OK', { 'mcp.endpoint': 'mcp://internal/portal', sandbox: 'wasm_strict' }),
      makeSpan(traceId, rootSpan.spanId, 'Superstep 1 · Isolated Workspace Normalization', 'mini-hr-onboarding', 36, 'OK', { scope: 'isolated_workspace_folder_hr' }),
      makeSpan(traceId, rootSpan.spanId, 'Superstep 2 · Commit Knowledge to Wiki-Forge', 'mini-hr-onboarding', 44, 'OK', { 'mcp.endpoint': 'mcp://internal/wiki-forge', hitl: 'approved' }),
    ],
  };
  runsMap.set(runId, seeded);
  pushBusMessage({
    runId,
    sender: 'mini-hr-onboarding',
    receiver: 'mcp://internal/wiki-forge',
    type: 'response',
    action: 'WIKI_FORGE_COMMIT',
    summary: '4 HR onboarding pages committed after operator HITL approval.',
  });
})();

async function startServer() {
  const app = express();
  app.use(express.json());

  // API Routes
  app.get('/api/v1/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', protocol: 'a2a-v1.0', executionModel: 'pregel_bsp' });
  });

  app.get('/api/v1/agents', (_req: Request, res: Response) => {
    res.json({ agents: agentsStore, apps: workspaceApps });
  });

  app.post('/api/v1/agents', (req: Request, res: Response) => {
    const body = req.body as Partial<AgentNode>;
    if (!body.id || !body.name || !body.type || !body.role) {
      res.status(400).json({ error: 'id, name, type, and role are required' });
      return;
    }
    const created: AgentNode = {
      id: body.id,
      name: body.name,
      provider: body.provider ?? 'agentmesh',
      type: body.type,
      role: body.role,
      protocol: body.protocol ?? 'A2A + MCP',
      capabilities: body.capabilities ?? ['custom_task'],
      sandbox: body.sandbox ?? 'isolated_context',
      scope: body.scope,
      schedule: body.schedule,
      status: 'online',
      lastHeartbeat: nowIso(),
      description: body.description ?? 'Custom registered worker node.',
    };
    agentsStore.push(created);
    pushBusMessage({
      runId: 'mesh-registry',
      sender: created.id,
      receiver: 'orchestrator-supervisor',
      type: 'info',
      action: 'AGENT_REGISTERED',
      summary: `Registered ${created.type} (${created.role}) with sandbox=${created.sandbox}`,
    });
    res.status(201).json(created);
  });

  app.get('/api/v1/mcp/tools', (_req: Request, res: Response) => {
    res.json({ tools: mcpTools });
  });

  app.get('/api/v1/bus', (_req: Request, res: Response) => {
    res.json({ messages: busMessages });
  });

  app.get('/api/v1/config', (_req: Request, res: Response) => {
    res.json({ yaml: configYaml });
  });

  app.put('/api/v1/config', (req: Request, res: Response) => {
    const { yaml } = req.body as { yaml?: string };
    if (typeof yaml !== 'string' || !yaml.trim()) {
      res.status(400).json({ error: 'yaml string is required' });
      return;
    }
    configYaml = yaml;
    res.json({ yaml: configYaml, updatedAt: nowIso() });
  });

  app.get('/api/v1/runs', (_req: Request, res: Response) => {
    const list = Array.from(runsMap.values()).sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );
    res.json({ runs: list });
  });

  app.post('/api/v1/runs', (req: Request, res: Response) => {
    const { presetId = 'knowledge-ingestion', task } = req.body as {
      presetId?: string;
      task?: string;
    };
    const resolvedTask =
      task?.trim() ||
      'Estrai gli ultimi report HR dal portale legacy e aggiornali su Wiki-Forge';
    const runId = uid('run');
    const traceId = `trace-${Math.random().toString(16).slice(2, 18)}`;
    const rootSpan = makeSpan(
      traceId,
      null,
      `Pregel BSP Mesh Run · ${presetId}`,
      'orchestrator-supervisor',
      12,
      'OK',
      { 'mesh.protocol': 'a2a-v1.0', preset: presetId }
    );

    const run: OrchestratorRun = {
      id: runId,
      presetId,
      task: resolvedTask,
      status: 'queued',
      currentSuperstep: 0,
      traceId,
      createdAt: nowIso(),
      updatedAt: nowIso(),
      checkpoints: [],
      spans: [rootSpan],
      pendingApproval: null,
    };

    const plan = buildWorkflowPlan(presetId, resolvedTask);
    runsMap.set(runId, run);
    runPlans.set(runId, plan);

    pushBusMessage({
      runId,
      sender: 'mesh-control-plane',
      receiver: 'orchestrator-supervisor',
      type: 'task',
      action: 'RUN_DISPATCHED',
      summary: resolvedTask,
    });

    advanceRunToNextGate(runId, plan);
    res.status(201).json(run);
  });

  app.get('/api/v1/runs/:id/events', (req: Request, res: Response) => {
    const runId = String(req.params.id);
    const run = runsMap.get(runId);
    if (!run) {
      res.status(404).json({ error: 'Run not found' });
      return;
    }

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    res.write(`event: run_update\ndata: ${JSON.stringify(run)}\n\n`);

    let subs = sseSubscribers.get(runId);
    if (!subs) {
      subs = new Set();
      sseSubscribers.set(runId, subs);
    }
    subs.add(res);

    req.on('close', () => {
      subs?.delete(res);
      if (subs && subs.size === 0) {
        sseSubscribers.delete(runId);
      }
    });
  });

  app.post('/api/v1/runs/:id/approval', (req: Request, res: Response) => {
    const runId = String(req.params.id);
    const run = runsMap.get(runId);
    if (!run) {
      res.status(404).json({ error: 'Run not found' });
      return;
    }
    if (run.status !== 'awaiting_approval' || !run.pendingApproval) {
      res.status(409).json({ error: 'Run is not awaiting approval' });
      return;
    }

    const { decision, reviewerNote } = req.body as {
      decision?: 'approve' | 'reject';
      reviewerNote?: string;
    };

    const gate = run.pendingApproval;
    const lastCheckpoint = run.checkpoints[run.checkpoints.length - 1];
    run.reviewerNote = reviewerNote?.trim() || (decision === 'approve' ? 'Approved by operator' : 'Rejected by operator');

    if (decision === 'reject') {
      if (lastCheckpoint) {
        lastCheckpoint.status = 'rolled_back';
        lastCheckpoint.stateSnapshot = {
          ...lastCheckpoint.stateSnapshot,
          rolledBackReason: run.reviewerNote,
        };
      }
      run.status = 'rolled_back';
      run.pendingApproval = null;
      run.updatedAt = nowIso();
      run.outputSummary = `Idempotent rollback executed at Superstep ${run.currentSuperstep}: ${run.reviewerNote}`;
      const lastSpan = run.spans[run.spans.length - 1];
      if (lastSpan) lastSpan.status = 'ROLLED_BACK';

      pushBusMessage({
        runId: run.id,
        sender: 'human-operator',
        receiver: gate.agentId,
        type: 'rollback',
        action: 'HITL_REJECTED_ROLLBACK',
        summary: run.outputSummary,
      });
      broadcastRunUpdate(run);
      res.json(run);
      return;
    }

    // Approved: finalize paused checkpoint and resume remaining plan
    if (lastCheckpoint) {
      lastCheckpoint.status = 'completed';
      lastCheckpoint.stateSnapshot = {
        ...lastCheckpoint.stateSnapshot,
        approvedBy: 'operator',
      };
    }
    const lastSpan = run.spans[run.spans.length - 1];
    if (lastSpan) {
      lastSpan.status = 'OK';
      lastSpan.attributes['hitl.gate'] = 'approved';
    }
    run.pendingApproval = null;
    run.status = 'running';
    run.updatedAt = nowIso();

    pushBusMessage({
      runId: run.id,
      sender: 'human-operator',
      receiver: gate.agentId,
      type: 'response',
      action: 'HITL_APPROVED',
      summary: `Approved ${gate.capability} (${run.reviewerNote})`,
    });
    broadcastRunUpdate(run);

    const plan = runPlans.get(run.id) ?? [];
    advanceRunToNextGate(run.id, plan);
    res.json(run);
  });

  app.post('/api/v1/runs/:id/rollback', (req: Request, res: Response) => {
    const runId = String(req.params.id);
    const run = runsMap.get(runId);
    if (!run) {
      res.status(404).json({ error: 'Run not found' });
      return;
    }
    run.status = 'rolled_back';
    run.pendingApproval = null;
    run.updatedAt = nowIso();
    run.outputSummary = 'Manual state-manager rollback restored last verified superstep checkpoint.';
    for (const cp of run.checkpoints) {
      if (cp.status === 'paused_hitl') cp.status = 'rolled_back';
    }
    pushBusMessage({
      runId: run.id,
      sender: 'state-manager',
      receiver: 'orchestrator-supervisor',
      type: 'rollback',
      action: 'CHECKPOINT_ROLLBACK',
      summary: run.outputSummary,
    });
    broadcastRunUpdate(run);
    res.json(run);
  });

  // Frontend mounting: Vite middleware in dev, static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.use((_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`AgentMesh Orchestrator & Studio listening on http://${HOST}:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start AgentMesh server:', err);
  process.exit(1);
});
