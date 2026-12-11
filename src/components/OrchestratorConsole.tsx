import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Play,
  RotateCcw,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import type { OrchestratorRun } from '../types/mesh';

interface OrchestratorConsoleProps {
  runs: OrchestratorRun[];
  selectedRunId: string | null;
  onSelectRun: (runId: string) => void;
  onLaunchRun: (presetId: string, task: string) => Promise<void>;
  onApproveDecision: (
    runId: string,
    decision: 'approve' | 'reject',
    note: string
  ) => Promise<void>;
  onRollbackRun: (runId: string) => Promise<void>;
  isSubmitting: boolean;
}

export const OrchestratorConsole: React.FC<OrchestratorConsoleProps> = ({
  runs,
  selectedRunId,
  onSelectRun,
  onLaunchRun,
  onApproveDecision,
  onRollbackRun,
  isSubmitting,
}) => {
  const [presetId, setPresetId] = useState('knowledge-ingestion');
  const [taskInput, setTaskInput] = useState(
    'Estrai gli ultimi report HR dal portale legacy e aggiornali su Wiki-Forge'
  );
  const [statusFilter, setStatusFilter] = useState<'all' | 'awaiting_approval' | 'completed'>('all');
  const [reviewerNote, setReviewerNote] = useState('');

  const filteredRuns = runs.filter((run) => {
    if (statusFilter === 'all') return true;
    return run.status === statusFilter;
  });

  const activeRun =
    runs.find((r) => r.id === selectedRunId) ?? filteredRuns[0] ?? runs[0] ?? null;

  const handlePresetChange = (nextPreset: string) => {
    setPresetId(nextPreset);
    if (nextPreset === 'knowledge-ingestion') {
      setTaskInput('Estrai gli ultimi report HR dal portale legacy e aggiornali su Wiki-Forge');
    } else if (nextPreset === 'proactive-project-sync') {
      setTaskInput('Analisi codebase notturna, report avanzamento e aggiornamento agenda');
    } else {
      setTaskInput('Valida manifesto C64, assembla PRG e genera immagine disco D64');
    }
  };

  const handleSubmitLaunch = async (e: React.FormEvent) => {
    e.preventDefault();
    await onLaunchRun(presetId, taskInput);
  };

  return (
    <div className="space-y-8">
      {/* Run Dispatcher Form */}
      <section className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <h1 className="font-display text-xl font-bold text-white">
              Pregel BSP Orchestrator Console
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Dispatch multi-agent superstep graphs via POST /api/v1/runs and inspect live SSE checkpoints.
            </p>
          </div>
          <div className="text-xs font-mono text-slate-400">
            Endpoint: POST /api/v1/runs · SSE /events
          </div>
        </div>

        <form onSubmit={handleSubmitLaunch} className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-3">
            <label htmlFor="preset-select" className="block text-xs font-medium text-slate-300 mb-1.5">
              Workflow Topology
            </label>
            <select
              id="preset-select"
              value={presetId}
              onChange={(e) => handlePresetChange(e.target.value)}
              className="w-full h-10 px-3 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-blue-500"
            >
              <option value="knowledge-ingestion">Knowledge Ingestion (Grokbot + Minis)</option>
              <option value="proactive-project-sync">Proactive Sync (Dots + Muse + Minis)</option>
              <option value="c64-game-build">C64 Studio Build (c64forge MCP)</option>
            </select>
          </div>

          <div className="lg:col-span-7">
            <label htmlFor="task-input" className="block text-xs font-medium text-slate-300 mb-1.5">
              Task Prompt
            </label>
            <input
              id="task-input"
              type="text"
              value={taskInput}
              onChange={(e) => setTaskInput(e.target.value)}
              placeholder="Describe the cross-agent task..."
              className="w-full h-10 px-3 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="lg:col-span-2 flex items-end">
            <button
              type="submit"
              disabled={isSubmitting || !taskInput.trim()}
              className="w-full h-10 inline-flex items-center justify-center gap-2 px-4 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Play className="w-3.5 h-3.5" />
              Start Run
            </button>
          </div>
        </form>
      </section>

      {/* Split Layout: Run Selector + Active Run Inspector */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left List */}
        <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-bold text-white">Execution History</h2>
              <span className="text-xs font-mono text-slate-400 tabular-nums">{runs.length} runs</span>
            </div>
            <div className="flex items-center gap-1 p-1 bg-slate-950 rounded-lg border border-slate-800">
              {(['all', 'awaiting_approval', 'completed'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`flex-1 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    statusFilter === tab
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab === 'all' ? 'All' : tab === 'awaiting_approval' ? 'Pending Gate' : 'Completed'}
                </button>
              ))}
            </div>
          </div>

          {filteredRuns.length === 0 ? (
            <div className="p-6 text-sm text-slate-400">
              No runs match the current filter.
            </div>
          ) : (
            <div className="divide-y divide-slate-800 max-h-[540px] overflow-y-auto">
              {filteredRuns.map((run) => {
                const isSelected = activeRun?.id === run.id;
                return (
                  <button
                    key={run.id}
                    type="button"
                    onClick={() => onSelectRun(run.id)}
                    className={`w-full text-left p-4 transition-colors ${
                      isSelected ? 'bg-slate-800/70' : 'hover:bg-slate-800/30'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-mono">
                      <span className="text-slate-300">{run.id}</span>
                      <span
                        className={`font-medium ${
                          run.status === 'completed'
                            ? 'text-emerald-400'
                            : run.status === 'awaiting_approval'
                              ? 'text-amber-400'
                              : run.status === 'rolled_back'
                                ? 'text-red-400'
                                : 'text-blue-400'
                        }`}
                      >
                        {run.status.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="text-sm font-medium text-white mt-1 line-clamp-2">
                      {run.task}
                    </div>
                    <div className="text-xs text-slate-500 mt-1.5 font-mono tabular-nums">
                      Superstep {run.currentSuperstep} · {run.presetId}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Inspector */}
        <div className="lg:col-span-8 space-y-6">
          {!activeRun ? (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-sm text-slate-400">
              Select an execution run or start a new workflow above.
            </div>
          ) : (
            <>
              {/* Run Header & HITL Gate */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-xs font-mono text-slate-400 tabular-nums">
                      {activeRun.id} · Trace {activeRun.traceId} · {activeRun.presetId}
                    </div>
                    <h2 className="font-display text-lg font-bold text-white">{activeRun.task}</h2>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                        activeRun.status === 'completed'
                          ? 'text-emerald-400'
                          : activeRun.status === 'awaiting_approval'
                            ? 'text-amber-400'
                            : activeRun.status === 'rolled_back'
                              ? 'text-red-400'
                              : 'text-blue-400'
                      }`}
                    >
                      {activeRun.status === 'completed' ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : activeRun.status === 'awaiting_approval' ? (
                        <ShieldAlert className="w-4 h-4" />
                      ) : activeRun.status === 'rolled_back' ? (
                        <XCircle className="w-4 h-4" />
                      ) : (
                        <Clock className="w-4 h-4" />
                      )}
                      {activeRun.status.replace('_', ' ')}
                    </span>

                    {activeRun.status !== 'rolled_back' && (
                      <button
                        type="button"
                        onClick={() => onRollbackRun(activeRun.id)}
                        disabled={isSubmitting}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Rollback
                      </button>
                    )}
                  </div>
                </div>

                {/* Human-in-the-Loop Approval Gate */}
                {activeRun.status === 'awaiting_approval' && activeRun.pendingApproval && (
                  <div className="pt-5 border-t border-slate-800 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-amber-400 text-sm font-semibold">
                        <ShieldAlert className="w-4 h-4 shrink-0" />
                        Human-in-the-Loop Gate Paused (Superstep {activeRun.currentSuperstep})
                      </div>
                      <span className="text-xs font-mono text-slate-400">
                        {activeRun.pendingApproval.agentId} · {activeRun.pendingApproval.mcpEndpoint}
                      </span>
                    </div>

                    <p className="text-sm text-slate-200">
                      {activeRun.pendingApproval.actionSummary}
                    </p>

                    <div className="flex flex-col sm:flex-row gap-3">
                      <input
                        type="text"
                        value={reviewerNote}
                        onChange={(e) => setReviewerNote(e.target.value)}
                        placeholder="Optional operator audit note..."
                        className="flex-1 h-10 px-3 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
                      />
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => {
                          onApproveDecision(activeRun.id, 'approve', reviewerNote);
                          setReviewerNote('');
                        }}
                        className="h-10 px-4 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
                      >
                        Approve &amp; Commit
                      </button>
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => {
                          onApproveDecision(activeRun.id, 'reject', reviewerNote);
                          setReviewerNote('');
                        }}
                        className="h-10 px-4 bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
                      >
                        Reject &amp; Rollback
                      </button>
                    </div>
                  </div>
                )}

                {activeRun.outputSummary && (
                  <div className="pt-4 border-t border-slate-800 text-sm text-slate-300">
                    {activeRun.outputSummary}
                    {activeRun.reviewerNote && (
                      <div className="text-xs font-mono text-slate-400 mt-1">
                        Operator note: {activeRun.reviewerNote}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Superstep Checkpoints Table */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold text-white">
                    Superstep Checkpoints (State Manager)
                  </h3>
                  <span className="text-xs font-mono text-slate-400 tabular-nums">
                    {activeRun.checkpoints.length} checkpoints
                  </span>
                </div>

                {activeRun.checkpoints.length === 0 ? (
                  <div className="p-6 text-sm text-slate-400">
                    Initializing Superstep 0...
                  </div>
                ) : (
                  <div className="divide-y divide-slate-800">
                    {activeRun.checkpoints.map((cp) => (
                      <div key={`${cp.step}-${cp.timestamp}`} className="px-6 py-4 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="text-sm font-semibold text-white">{cp.label}</div>
                          <div className="text-xs font-mono text-slate-400 tabular-nums">
                            {cp.agentId} · {cp.status} · {new Date(cp.timestamp).toLocaleTimeString()}
                          </div>
                        </div>
                        <div className="text-xs font-mono text-slate-400 overflow-x-auto">
                          {Object.entries(cp.stateSnapshot)
                            .map(([k, v]) => `${k}=${String(v)}`)
                            .join('  ·  ')}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* OpenTelemetry Distributed Spans */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold text-white">
                    OpenTelemetry Distributed Trace
                  </h3>
                  <span className="text-xs font-mono text-slate-400 tabular-nums">
                    {activeRun.spans.length} spans
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                      <tr>
                        <th className="px-6 py-3 font-medium">Span ID</th>
                        <th className="px-6 py-3 font-medium">Operation</th>
                        <th className="px-6 py-3 font-medium">Service</th>
                        <th className="px-6 py-3 font-medium">Status</th>
                        <th className="px-6 py-3 font-medium text-right">Duration</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {activeRun.spans.map((span) => (
                        <tr key={span.spanId} className="hover:bg-slate-800/40">
                          <td className="px-6 py-3 font-mono text-slate-400 tabular-nums">
                            {span.spanId}
                          </td>
                          <td className="px-6 py-3 text-slate-200 font-medium">
                            {span.operationName}
                          </td>
                          <td className="px-6 py-3 font-mono text-slate-400">{span.serviceName}</td>
                          <td
                            className={`px-6 py-3 font-mono ${
                              span.status === 'OK'
                                ? 'text-emerald-400'
                                : span.status === 'PAUSED'
                                  ? 'text-amber-400'
                                  : 'text-red-400'
                            }`}
                          >
                            {span.status}
                          </td>
                          <td className="px-6 py-3 font-mono text-slate-300 text-right tabular-nums">
                            {span.durationMs} ms
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
};
