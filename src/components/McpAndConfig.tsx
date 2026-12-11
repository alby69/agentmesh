import React, { useEffect, useState } from 'react';
import { Check, Save } from 'lucide-react';
import type { McpToolSpec } from '../types/mesh';

interface McpAndConfigProps {
  tools: McpToolSpec[];
  configYaml: string;
  onSaveConfig: (yaml: string) => Promise<void>;
}

export const McpAndConfig: React.FC<McpAndConfigProps> = ({
  tools,
  configYaml,
  onSaveConfig,
}) => {
  const [draftYaml, setDraftYaml] = useState(configYaml);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setDraftYaml(configYaml);
  }, [configYaml]);

  const handleSave = async () => {
    await onSaveConfig(draftYaml);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="space-y-8">
      {/* MCP Tool Registry */}
      <section className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h1 className="font-display text-xl font-bold text-white">
              Model Context Protocol (MCP) Tool Registry
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Standardized tool endpoints exposed to heterogeneous agents with deterministic sandbox and HITL policies.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-400 tabular-nums">
            {tools.length} registered tools
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="px-6 py-3 font-medium">Tool Name</th>
                <th className="px-6 py-3 font-medium">MCP Endpoint</th>
                <th className="px-6 py-3 font-medium">Adapter</th>
                <th className="px-6 py-3 font-medium">Sandbox</th>
                <th className="px-6 py-3 font-medium">HITL Gate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {tools.map((tool) => (
                <tr key={tool.endpoint} className="hover:bg-slate-800/40">
                  <td className="px-6 py-4">
                    <div className="font-mono font-semibold text-white">{tool.name}</div>
                    <div className="text-slate-400 mt-0.5 max-w-md">{tool.description}</div>
                  </td>
                  <td className="px-6 py-4 font-mono text-blue-400 whitespace-nowrap">
                    {tool.endpoint}
                  </td>
                  <td className="px-6 py-4 font-mono text-slate-300 whitespace-nowrap">
                    {tool.providerAgentType}
                  </td>
                  <td className="px-6 py-4 font-mono text-slate-300 whitespace-nowrap">
                    {tool.sandboxRequired}
                  </td>
                  <td
                    className={`px-6 py-4 font-mono whitespace-nowrap ${
                      tool.requiresHitlApproval ? 'text-amber-400' : 'text-emerald-400'
                    }`}
                  >
                    {tool.requiresHitlApproval ? 'Approval Required' : 'Autonomous'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Declarative config.yaml Editor */}
      <section className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              Declarative Mesh Configuration (config.yaml)
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Central agent topology, isolated scopes, schedules, and strict WASM sandboxing constraints.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {savedNotice ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
            {savedNotice ? 'Configuration Saved' : 'Save config.yaml'}
          </button>
        </div>

        <textarea
          value={draftYaml}
          onChange={(e) => setDraftYaml(e.target.value)}
          rows={18}
          spellCheck={false}
          className="w-full p-4 bg-slate-950 border border-slate-800 rounded-lg font-mono text-xs text-slate-200 leading-relaxed focus:outline-none focus:border-blue-500"
        />
      </section>
    </div>
  );
};
