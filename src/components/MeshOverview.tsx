import React from 'react';
import { ArrowRight, CheckCircle2, Clock, ShieldAlert, Play } from 'lucide-react';
import type { A2ABusMessage, AgentNode, McpToolSpec, OrchestratorRun } from '../types/mesh';
import type { NavSection } from './TopBar';

interface MeshOverviewProps {
  agents: AgentNode[];
  tools: McpToolSpec[];
  runs: OrchestratorRun[];
  busMessages: A2ABusMessage[];
  onStartPreset: (presetId: string, task: string) => void;
  onNavigate: (section: NavSection) => void;
  onSelectRun: (runId: string) => void;
}

const WORKFLOW_PRESETS = [
  {
    id: 'knowledge-ingestion',
    title: 'Wiki-Forge HR Knowledge Ingestion',
    agentsLine: 'xAI Grokbot · Google Minis · HITL Gate',
    task: 'Estrai gli ultimi report HR dal portale legacy e aggiornali su Wiki-Forge',
    summary:
      'Grokbot authenticates into the legacy HR portal inside a strict WASM sandbox, passes normalized records to Google Minis in an isolated Workspace context, and pauses for operator approval before writing to Wiki-Forge.',
  },
  {
    id: 'proactive-project-sync',
    title: 'Proactive Sprint Audit & Briefing',
    agentsLine: 'OpenAI Dots · Meta Muse · Google Minis',
    task: 'Analisi codebase notturna, report avanzamento e aggiornamento agenda',
    summary:
      'OpenAI Dots runs persistent Codex CLI checks, Meta Muse resolves schedule availability, and Google Minis stages an executive summary email gated by human approval.',
  },
  {
    id: 'c64-game-build',
    title: 'C64 Studio Deterministic Build',
    agentsLine: 'OpenAI Dots · C64 Studio · c64forge MCP',
    task: 'Valida manifesto C64, assembla PRG e genera immagine disco D64',
    summary:
      'Validates game specs against c64-manifest.schema.json, compiles 6502 assembly deterministically with c64forge, and pauses for release approval prior to .d64 export.',
  },
];

export const MeshOverview: React.FC<MeshOverviewProps> = ({
  agents,
  tools,
  runs,
  busMessages,
  onStartPreset,
  onNavigate,
  onSelectRun,
}) => {
  const awaitingApprovalCount = runs.filter((r) => r.status === 'awaiting_approval').length;
  const completedCount = runs.filter((r) => r.status === 'completed').length;

  return (
    <div className="space-y-10">
      {/* Primary Hero Anchor */}
      <section className="bg-slate-900 border border-slate-800 rounded-xl p-8">
        <div className="max-w-3xl space-y-4">
          <div className="text-xs font-mono text-slate-400">
            Pregel BSP Supervisor · A2A v1.0 · Model Context Protocol
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
            Heterogeneous Multi-Agent Orchestration Control Plane
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
            Coordinate proactive, persistent, and computer-use agents across Google Minis, OpenAI
            Dots, Meta Muse, and xAI Grokbot with deterministic MCP toolchains, WASM sandboxing, and
            Human-in-the-Loop superstep checkpoints.
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={() =>
                onStartPreset(
                  'knowledge-ingestion',
                  'Estrai gli ultimi report HR dal portale legacy e aggiornali su Wiki-Forge'
                )
              }
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Play className="w-4 h-4" />
              Run Knowledge Ingestion
            </button>
            <button
              type="button"
              onClick={() => onNavigate('orchestrator')}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-semibold rounded-lg border border-slate-700 transition-colors whitespace-nowrap shrink-0"
            >
              Open Live Console
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Clean 4-column metric strip separated by hairline divider */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mt-8 pt-6 border-t border-slate-800">
          <div>
            <div className="text-xs text-slate-400">Registered Agent Nodes</div>
            <div className="mt-1 text-2xl font-display font-bold text-white tabular-nums">
              {agents.length}
            </div>
            <div className="mt-1 text-xs text-slate-500">4 vendor adapters + C64</div>
          </div>
          <div>
            <div className="text-xs text-slate-400">MCP Tool Endpoints</div>
            <div className="mt-1 text-2xl font-display font-bold text-white tabular-nums">
              {tools.length}
            </div>
            <div className="mt-1 text-xs text-slate-500">WASM &amp; isolated scopes</div>
          </div>
          <div>
            <div className="text-xs text-slate-400">Pending HITL Approvals</div>
            <div className="mt-1 text-2xl font-display font-bold text-amber-400 tabular-nums">
              {awaitingApprovalCount}
            </div>
            <div className="mt-1 text-xs text-slate-500">Idempotent gate active</div>
          </div>
          <div>
            <div className="text-xs text-slate-400">Verified Completed Runs</div>
            <div className="mt-1 text-2xl font-display font-bold text-emerald-400 tabular-nums">
              {completedCount}
            </div>
            <div className="mt-1 text-xs text-slate-500">OpenTelemetry traced</div>
          </div>
        </div>
      </section>

      {/* Orchestration Presets */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-display text-xl font-bold text-white">
            Reference Multi-Agent Workflows
          </h2>
          <span className="text-xs text-slate-400">
            Click any workflow to dispatch a live SSE run
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {WORKFLOW_PRESETS.map((preset) => (
            <div
              key={preset.id}
              className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-2.5">
                <div className="text-xs font-mono text-slate-400">{preset.agentsLine}</div>
                <h3 className="font-display text-base font-bold text-white">{preset.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{preset.summary}</p>
              </div>
              <div className="pt-4 border-t border-slate-800 flex items-center justify-between gap-3">
                <span className="text-xs font-mono text-slate-500 truncate">{preset.id}</span>
                <button
                  type="button"
                  onClick={() => onStartPreset(preset.id, preset.task)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-blue-600 text-slate-100 hover:text-white text-xs font-semibold rounded-lg border border-slate-700 hover:border-blue-500 transition-colors whitespace-nowrap shrink-0"
                >
                  <Play className="w-3.5 h-3.5" />
                  Execute
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Recent Runs & Message Bus Table */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-white">Recent Superstep Runs</h2>
            <button
              type="button"
              onClick={() => onNavigate('orchestrator')}
              className="text-xs font-medium text-blue-400 hover:text-blue-300"
            >
              Inspect all
            </button>
          </div>
          {runs.length === 0 ? (
            <div className="p-6 text-sm text-slate-400">
              No runs recorded yet. Launch a reference workflow above to stream superstep events.
            </div>
          ) : (
            <div className="divide-y divide-slate-800">
              {runs.slice(0, 5).map((run) => (
                <button
                  key={run.id}
                  type="button"
                  onClick={() => {
                    onSelectRun(run.id);
                    onNavigate('orchestrator');
                  }}
                  className="w-full text-left px-6 py-3.5 hover:bg-slate-800/50 transition-colors flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-white truncate">{run.task}</div>
                    <div className="text-xs font-mono text-slate-400 mt-0.5 tabular-nums">
                      {run.id} · Superstep {run.currentSuperstep} · {run.checkpoints.length} checkpoints
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                      run.status === 'completed'
                        ? 'text-emerald-400'
                        : run.status === 'awaiting_approval'
                          ? 'text-amber-400'
                          : run.status === 'rolled_back'
                            ? 'text-red-400'
                            : 'text-blue-400'
                    }`}
                  >
                    {run.status === 'completed' ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : run.status === 'awaiting_approval' ? (
                      <ShieldAlert className="w-3.5 h-3.5" />
                    ) : (
                      <Clock className="w-3.5 h-3.5" />
                    )}
                    {run.status.replace('_', ' ')}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-white">A2A Message Bus Log</h2>
            <span className="text-xs font-mono text-slate-500">Pub/Sub Events</span>
          </div>
          {busMessages.length === 0 ? (
            <div className="p-6 text-sm text-slate-400">
              No A2A bus traffic recorded yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-800">
              {busMessages.slice(0, 5).map((msg) => (
                <div key={msg.id} className="px-6 py-3.5 space-y-1">
                  <div className="flex items-center justify-between gap-4 text-xs font-mono">
                    <span className="text-slate-300 truncate">
                      {msg.sender} &rarr; {msg.receiver}
                    </span>
                    <span className="text-slate-500 tabular-nums shrink-0">
                      {new Date(msg.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 truncate">
                    {msg.action} · {msg.summary}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
