import React, { useCallback, useEffect, useRef, useState } from 'react';
import { TopBar, type NavSection } from './components/TopBar';
import { MeshOverview } from './components/MeshOverview';
import { OrchestratorConsole } from './components/OrchestratorConsole';
import { AgentRegistry } from './components/AgentRegistry';
import { McpAndConfig } from './components/McpAndConfig';
import type {
  A2ABusMessage,
  AgentNode,
  AgentProviderType,
  McpToolSpec,
  MeshRole,
  MeshWorkspaceApp,
  OrchestratorRun,
  SandboxMode,
} from './types/mesh';

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [agents, setAgents] = useState<AgentNode[]>([]);
  const [apps, setApps] = useState<MeshWorkspaceApp[]>([]);
  const [tools, setTools] = useState<McpToolSpec[]>([]);
  const [runs, setRuns] = useState<OrchestratorRun[]>([]);
  const [busMessages, setBusMessages] = useState<A2ABusMessage[]>([]);
  const [configYaml, setConfigYaml] = useState('');
  const [selectedRunId, setSelectedRunId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const eventSourceRef = useRef<EventSource | null>(null);

  const fetchMeshState = useCallback(async () => {
    try {
      const [agentsRes, toolsRes, runsRes, busRes, cfgRes] = await Promise.all([
        fetch('/api/v1/agents'),
        fetch('/api/v1/mcp/tools'),
        fetch('/api/v1/runs'),
        fetch('/api/v1/bus'),
        fetch('/api/v1/config'),
      ]);

      if (!agentsRes.ok || !toolsRes.ok || !runsRes.ok) {
        throw new Error('Failed to load AgentMesh control plane state.');
      }

      const agentsData = await agentsRes.json();
      const toolsData = await toolsRes.json();
      const runsData = await runsRes.json();
      const busData = await busRes.json();
      const cfgData = await cfgRes.json();

      setAgents(agentsData.agents ?? []);
      setApps(agentsData.apps ?? []);
      setTools(toolsData.tools ?? []);
      setRuns(runsData.runs ?? []);
      setBusMessages(busData.messages ?? []);
      setConfigYaml(cfgData.yaml ?? '');
      setErrorMsg(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unexpected connection error');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMeshState();
  }, [fetchMeshState]);

  const subscribeToRun = useCallback((runId: string) => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }

    const es = new EventSource(`/api/v1/runs/${runId}/events`);
    eventSourceRef.current = es;

    es.addEventListener('run_update', (evt: MessageEvent) => {
      try {
        const updated = JSON.parse(evt.data) as OrchestratorRun;
        setRuns((prev) => {
          const exists = prev.some((r) => r.id === updated.id);
          if (!exists) return [updated, ...prev];
          return prev.map((r) => (r.id === updated.id ? updated : r));
        });
        fetch('/api/v1/bus')
          .then((r) => r.json())
          .then((d) => setBusMessages(d.messages ?? []))
          .catch(() => {});

        if (updated.status === 'completed' || updated.status === 'rolled_back') {
          es.close();
          if (eventSourceRef.current === es) {
            eventSourceRef.current = null;
          }
        }
      } catch {
        // Ignore malformed event payloads
      }
    });

    es.onerror = () => {
      es.close();
    };
  }, []);

  useEffect(() => {
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    };
  }, []);

  const handleLaunchRun = async (presetId: string, task: string) => {
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/v1/runs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ presetId, task }),
      });
      if (!res.ok) throw new Error('Unable to start orchestrator run.');
      const created = (await res.json()) as OrchestratorRun;
      setRuns((prev) => [created, ...prev]);
      setSelectedRunId(created.id);
      setActiveSection('orchestrator');
      subscribeToRun(created.id);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error dispatching run');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleApproveDecision = async (
    runId: string,
    decision: 'approve' | 'reject',
    reviewerNote: string
  ) => {
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/v1/runs/${runId}/approval`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ decision, reviewerNote }),
      });
      if (!res.ok) throw new Error('Failed to submit HITL decision.');
      const updated = (await res.json()) as OrchestratorRun;
      setRuns((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      if (decision === 'approve') {
        subscribeToRun(runId);
      }
      const busRes = await fetch('/api/v1/bus');
      const busData = await busRes.json();
      setBusMessages(busData.messages ?? []);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Approval error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRollbackRun = async (runId: string) => {
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/v1/runs/${runId}/rollback`, { method: 'POST' });
      if (!res.ok) throw new Error('Rollback request failed.');
      const updated = (await res.json()) as OrchestratorRun;
      setRuns((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      const busRes = await fetch('/api/v1/bus');
      const busData = await busRes.json();
      setBusMessages(busData.messages ?? []);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Rollback error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegisterAgent = async (payload: {
    id: string;
    name: string;
    type: AgentProviderType;
    role: MeshRole;
    sandbox: SandboxMode;
    capabilities: string[];
    description: string;
  }) => {
    const res = await fetch('/api/v1/agents', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      setErrorMsg('Unable to register worker node.');
      return;
    }
    const created = (await res.json()) as AgentNode;
    setAgents((prev) => [...prev, created]);
  };

  const handleSaveConfig = async (yaml: string) => {
    const res = await fetch('/api/v1/config', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ yaml }),
    });
    if (res.ok) {
      setConfigYaml(yaml);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <TopBar
        activeSection={activeSection}
        onNavigate={setActiveSection}
        onQuickLaunch={() =>
          handleLaunchRun(
            'knowledge-ingestion',
            'Estrai gli ultimi report HR dal portale legacy e aggiornali su Wiki-Forge'
          )
        }
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8">
        {errorMsg && (
          <div className="mb-6 px-4 py-3 bg-red-950/50 border border-red-800 rounded-lg text-sm text-red-200 flex items-center justify-between">
            <span>{errorMsg}</span>
            <button
              type="button"
              onClick={() => setErrorMsg(null)}
              className="text-xs font-medium text-red-300 hover:text-white"
            >
              Dismiss
            </button>
          </div>
        )}

        {isLoading ? (
          <div className="space-y-6">
            <div className="h-56 bg-slate-900 border border-slate-800 rounded-xl animate-pulse" />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="h-44 bg-slate-900 border border-slate-800 rounded-xl animate-pulse" />
              <div className="h-44 bg-slate-900 border border-slate-800 rounded-xl animate-pulse" />
              <div className="h-44 bg-slate-900 border border-slate-800 rounded-xl animate-pulse" />
            </div>
          </div>
        ) : (
          <>
            {activeSection === 'overview' && (
              <MeshOverview
                agents={agents}
                tools={tools}
                runs={runs}
                busMessages={busMessages}
                onStartPreset={handleLaunchRun}
                onNavigate={setActiveSection}
                onSelectRun={(id) => {
                  setSelectedRunId(id);
                  subscribeToRun(id);
                }}
              />
            )}

            {activeSection === 'orchestrator' && (
              <OrchestratorConsole
                runs={runs}
                selectedRunId={selectedRunId}
                onSelectRun={(id) => {
                  setSelectedRunId(id);
                  subscribeToRun(id);
                }}
                onLaunchRun={handleLaunchRun}
                onApproveDecision={handleApproveDecision}
                onRollbackRun={handleRollbackRun}
                isSubmitting={isSubmitting}
              />
            )}

            {activeSection === 'fleet' && (
              <AgentRegistry
                agents={agents}
                apps={apps}
                onRegisterAgent={handleRegisterAgent}
              />
            )}

            {activeSection === 'mcp' && (
              <McpAndConfig
                tools={tools}
                configYaml={configYaml}
                onSaveConfig={handleSaveConfig}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}
