import React, { useState } from 'react';
import { Plus, Search } from 'lucide-react';
import type { AgentNode, AgentProviderType, MeshRole, MeshWorkspaceApp, SandboxMode } from '../types/mesh';

interface AgentRegistryProps {
  agents: AgentNode[];
  apps: MeshWorkspaceApp[];
  onRegisterAgent: (payload: {
    id: string;
    name: string;
    type: AgentProviderType;
    role: MeshRole;
    sandbox: SandboxMode;
    capabilities: string[];
    description: string;
  }) => Promise<void>;
}

export const AgentRegistry: React.FC<AgentRegistryProps> = ({
  agents,
  apps,
  onRegisterAgent,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | AgentProviderType>('all');
  const [showRegisterForm, setShowRegisterForm] = useState(false);

  const [newId, setNewId] = useState('');
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState<AgentProviderType>('google_minis');
  const [newRole, setNewRole] = useState<MeshRole>('Workspace_Delegator');
  const [newSandbox, setNewSandbox] = useState<SandboxMode>('isolated_context');
  const [newCaps, setNewCaps] = useState('drive_read, wiki_forge_ingest');
  const [newDesc, setNewDesc] = useState('');

  const filteredAgents = agents.filter((agent) => {
    const matchesType = typeFilter === 'all' || agent.type === typeFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      agent.id.toLowerCase().includes(q) ||
      agent.name.toLowerCase().includes(q) ||
      agent.role.toLowerCase().includes(q) ||
      agent.capabilities.some((c) => c.toLowerCase().includes(q));
    return matchesType && matchesSearch;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newId.trim() || !newName.trim()) return;
    await onRegisterAgent({
      id: newId.trim(),
      name: newName.trim(),
      type: newType,
      role: newRole,
      sandbox: newSandbox,
      capabilities: newCaps
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      description: newDesc.trim() || 'Registered heterogeneous worker node.',
    });
    setNewId('');
    setNewName('');
    setNewDesc('');
    setShowRegisterForm(false);
  };

  return (
    <div className="space-y-10">
      {/* Heterogeneous Nodes Section */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-xl font-bold text-white">
              Heterogeneous Agent Fleet
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Worker nodes registered via A2A v1.0 across Google Minis, OpenAI Dots, Meta Muse, xAI Grokbot, and C64 Studio.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowRegisterForm((v) => !v)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            {showRegisterForm ? 'Close Form' : 'Register Worker Node'}
          </button>
        </div>

        {showRegisterForm && (
          <form
            onSubmit={handleSubmit}
            className="bg-slate-900 border border-slate-800 rounded-xl p-6 grid grid-cols-1 md:grid-cols-3 gap-4"
          >
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Node ID</label>
              <input
                type="text"
                required
                value={newId}
                onChange={(e) => setNewId(e.target.value)}
                placeholder="mini-finance-audit"
                className="w-full h-10 px-3 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100 font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Display Name</label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Google Minis · Finance Audit"
                className="w-full h-10 px-3 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Provider Adapter</label>
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value as AgentProviderType)}
                className="w-full h-10 px-3 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100"
              >
                <option value="google_minis">google_minis</option>
                <option value="openai_dots">openai_dots</option>
                <option value="meta_muse">meta_muse</option>
                <option value="xai_grokbot">xai_grokbot</option>
                <option value="c64_studio_agents">c64_studio_agents</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Mesh Role</label>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as MeshRole)}
                className="w-full h-10 px-3 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100"
              >
                <option value="Workspace_Delegator">Workspace_Delegator</option>
                <option value="Persistent_Planner">Persistent_Planner</option>
                <option value="Personal_Coordinator">Personal_Coordinator</option>
                <option value="Computer_Use_Executor">Computer_Use_Executor</option>
                <option value="Deterministic_Toolchain">Deterministic_Toolchain</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Sandbox Policy</label>
              <select
                value={newSandbox}
                onChange={(e) => setNewSandbox(e.target.value as SandboxMode)}
                className="w-full h-10 px-3 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100"
              >
                <option value="isolated_context">isolated_context</option>
                <option value="cloud_container">cloud_container</option>
                <option value="oauth_scoped">oauth_scoped</option>
                <option value="wasm_strict">wasm_strict</option>
                <option value="deterministic_cli">deterministic_cli</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Capabilities (comma-separated)
              </label>
              <input
                type="text"
                value={newCaps}
                onChange={(e) => setNewCaps(e.target.value)}
                className="w-full h-10 px-3 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100 font-mono"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Description</label>
              <input
                type="text"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Isolated scope responsibilities..."
                className="w-full h-10 px-3 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100"
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                className="w-full h-10 px-4 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg transition-colors"
              >
                Save Node to Registry
              </button>
            </div>
          </form>
        )}

        {/* Filter & Search Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by node ID, role, or capability..."
              className="w-full h-10 pl-9 pr-3 bg-slate-900 border border-slate-800 rounded-lg text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg">
            {(
              [
                ['all', 'All'],
                ['google_minis', 'Google Minis'],
                ['openai_dots', 'OpenAI Dots'],
                ['meta_muse', 'Meta Muse'],
                ['xai_grokbot', 'xAI Grokbot'],
                ['c64_studio_agents', 'C64 Studio'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setTypeFilter(val)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  typeFilter === val
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Agent Nodes Table */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          {filteredAgents.length === 0 ? (
            <div className="p-8 text-sm text-slate-400">
              No registered agent nodes match your search criteria.
            </div>
          ) : (
            <div className="divide-y divide-slate-800">
              {filteredAgents.map((agent) => (
                <div
                  key={agent.id}
                  className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 max-w-2xl">
                    <div className="text-xs font-mono text-slate-400">
                      {agent.id} · {agent.role} · {agent.protocol}
                    </div>
                    <h3 className="font-display text-base font-bold text-white">{agent.name}</h3>
                    <p className="text-sm text-slate-400 leading-relaxed">{agent.description}</p>
                    <div className="text-xs font-mono text-slate-500 pt-1">
                      Capabilities: {agent.capabilities.join(' · ')}
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row lg:flex-col lg:items-end gap-2 shrink-0 text-xs font-mono">
                    <span className="text-emerald-400 font-semibold">Status: {agent.status}</span>
                    <span className="text-slate-400">Sandbox: {agent.sandbox}</span>
                    {agent.schedule && (
                      <span className="text-slate-500">Schedule: {agent.schedule}</span>
                    )}
                    {agent.scope && (
                      <span className="text-slate-500">Scope: {agent.scope}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Monorepo Apps Directory */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-lg font-bold text-white">
            Monorepo Applications &amp; Domain Suites
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Specialized AgentMesh vertical applications sharing the A2A + MCP infrastructure.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {apps.map((app) => (
            <div
              key={app.id}
              className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-3"
            >
              <div className="flex items-center justify-between gap-2 text-xs font-mono">
                <span className="text-slate-400">{app.stack}</span>
                <span
                  className={
                    app.status === 'active' ? 'text-emerald-400' : 'text-blue-400'
                  }
                >
                  {app.status === 'active' ? 'Active' : 'Blueprint'}
                </span>
              </div>
              <h3 className="font-display text-base font-bold text-white">{app.name}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{app.description}</p>
              <div className="pt-3 border-t border-slate-800 text-xs font-mono text-slate-500">
                {app.capabilities.join(' · ')}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
