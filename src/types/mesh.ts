export type AgentProviderType =
  | 'google_minis'
  | 'openai_dots'
  | 'meta_muse'
  | 'xai_grokbot'
  | 'c64_studio_agents';

export type MeshRole =
  | 'Workspace_Delegator'
  | 'Persistent_Planner'
  | 'Personal_Coordinator'
  | 'Computer_Use_Executor'
  | 'Deterministic_Toolchain';

export type SandboxMode =
  | 'isolated_context'
  | 'cloud_container'
  | 'oauth_scoped'
  | 'wasm_strict'
  | 'deterministic_cli';

export interface AgentNode {
  id: string;
  name: string;
  provider: 'google' | 'openai' | 'meta' | 'xai' | 'agentmesh';
  type: AgentProviderType;
  role: MeshRole;
  protocol: string;
  capabilities: string[];
  sandbox: SandboxMode;
  scope?: string;
  schedule?: string;
  status: 'online' | 'busy' | 'standby';
  lastHeartbeat: string;
  description: string;
}

export interface McpToolSpec {
  name: string;
  endpoint: string;
  providerAgentType: AgentProviderType;
  sandboxRequired: SandboxMode;
  requiresHitlApproval: boolean;
  description: string;
  schemaSummary: string;
}

export type RunStatus =
  | 'queued'
  | 'running'
  | 'awaiting_approval'
  | 'completed'
  | 'rolled_back'
  | 'failed';

export interface SuperstepCheckpoint {
  step: number;
  label: string;
  agentId: string;
  mcpTool?: string;
  status: 'completed' | 'paused_hitl' | 'rolled_back' | 'pending';
  timestamp: string;
  stateSnapshot: Record<string, string | number | boolean>;
}

export interface OtelSpan {
  traceId: string;
  spanId: string;
  parentSpanId: string | null;
  operationName: string;
  serviceName: string;
  durationMs: number;
  status: 'OK' | 'PAUSED' | 'ROLLED_BACK';
  timestamp: string;
  attributes: Record<string, string>;
}

export interface A2ABusMessage {
  id: string;
  runId: string;
  sender: string;
  receiver: string;
  type: 'task' | 'response' | 'approval_request' | 'rollback' | 'info';
  action: string;
  timestamp: string;
  summary: string;
}

export interface PendingApproval {
  gateId: string;
  agentId: string;
  capability: string;
  mcpEndpoint: string;
  actionSummary: string;
  riskLevel: 'high' | 'medium';
  requestedAt: string;
}

export interface OrchestratorRun {
  id: string;
  presetId: string;
  task: string;
  status: RunStatus;
  currentSuperstep: number;
  traceId: string;
  createdAt: string;
  updatedAt: string;
  checkpoints: SuperstepCheckpoint[];
  spans: OtelSpan[];
  pendingApproval: PendingApproval | null;
  reviewerNote?: string;
  outputSummary?: string;
}

export interface MeshWorkspaceApp {
  id: string;
  name: string;
  stack: string;
  agentClass: string;
  description: string;
  capabilities: string[];
  status: 'active' | 'blueprint';
}
