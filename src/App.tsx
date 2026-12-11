import React, { useState, useEffect } from 'react';
import { 
  Network, Radio, Database, Cpu, Bot, Mic, Newspaper, BarChart3, 
  Workflow, Layers, ShieldCheck, Play, RefreshCw, Send, Settings, 
  Terminal, Activity, Zap, CheckCircle2, Server, HardDrive, Lock, Globe,
  FileText, Coins, ArrowRight, Sparkles, AlertCircle
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'apps' | 'a2a' | 'vault' | 'settings'>('dashboard');
  const [selectedApp, setSelectedApp] = useState<'newsletter' | 'podcast' | 'econnet' | 'motedico' | 'erpseed' | 'proserver'>('newsletter');

  // Simulation states
  const [scanStatus, setScanStatus] = useState<'idle' | 'scanning' | 'success'>('idle');
  const [articles, setArticles] = useState([
    { id: 1, title: 'Autonomous Multi-Agent Coordination via Nostr Relays', source: 'Substack AI Brief', score: 0.94, relevant: true, date: '2026-12-10' },
    { id: 2, title: 'Decentralized IPFS Storage for AI Agent Memory Vaults', source: 'Tech decentral', score: 0.89, relevant: true, date: '2026-12-09' },
    { id: 3, title: 'Graeberian Economic Simulation in ABM Markets', source: 'EconNet Digest', score: 0.78, relevant: true, date: '2026-12-08' },
    { id: 4, title: 'Enterprise ERPSeed Agents with FatturaPA Integration', source: 'Enterprise IT', score: 0.62, relevant: false, date: '2026-12-07' },
  ]);

  const [podcastEpisodes, setPodcastEpisodes] = useState([
    { id: 1, title: 'Ep. 42: The Sovereign AI Mesh & Nostr P2P', duration: '14 min', status: 'Ready', sats: 1200 },
    { id: 2, title: 'Ep. 41: Autonomous Markets & RL Consumers', duration: '18 min', status: 'Ready', sats: 950 },
  ]);
  const [isGeneratingPodcast, setIsGeneratingPodcast] = useState(false);

  // EconNet simulation
  const [econTicks, setEconTicks] = useState(120);
  const [econRunning, setEconRunning] = useState(false);
  const [econStats, setEconStats] = useState({ gdp: 14250, agents: 64, inflation: '1.8%', mode: 'Graeberian Care' });

  // A2A Logs
  const [logs, setLogs] = useState([
    { timestamp: '00:21:10', sender: 'erpseed-agent-01', action: 'SYNC_CAPABILITIES', status: 'success', details: 'Registered 14 tenant modules on relay' },
    { timestamp: '00:20:45', sender: 'newsletter-filter', action: 'SEMANTIC_SCAN', status: 'success', details: 'Processed 24 RSS feeds, extracted 4 articles' },
    { timestamp: '00:19:30', sender: 'podcast-generator', action: 'TTS_SYNTHESIS', status: 'success', details: 'Synthesized Italian podcast audio (14 min)' },
    { timestamp: '00:18:12', sender: 'econnet-engine', action: 'TICK_UPDATE', status: 'success', details: 'Simulated 100 economic agents, equilibrium reached' },
  ]);

  useEffect(() => {
    let timer: any;
    if (econRunning) {
      timer = setInterval(() => {
        setEconTicks(t => t + 10);
        setEconStats(prev => ({
          ...prev,
          gdp: prev.gdp + Math.floor(Math.random() * 400 - 150),
        }));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [econRunning]);

  const handleScanRSS = () => {
    setScanStatus('scanning');
    setTimeout(() => {
      setScanStatus('success');
      setLogs(prev => [
        { timestamp: new Date().toLocaleTimeString(), sender: 'newsletter-filter', action: 'RSS_SCAN', status: 'success', details: 'Successfully fetched and scored 3 new articles' },
        ...prev
      ]);
    }, 1500);
  };

  const handleGeneratePodcast = () => {
    setIsGeneratingPodcast(true);
    setTimeout(() => {
      setIsGeneratingPodcast(false);
      setPodcastEpisodes(prev => [
        { id: Date.now(), title: 'Ep. 43: Cognitive Filtering & Autonomous P2P', duration: '16 min', status: 'Ready', sats: 1450 },
        ...prev
      ]);
      setLogs(prev => [
        { timestamp: new Date().toLocaleTimeString(), sender: 'podcast-generator', action: 'GENERATE_PODCAST', status: 'success', details: 'Converted selected articles to Italian podcast via Gemini & TTS' },
        ...prev
      ]);
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Top Navbar */}
      <header className="border-b border-slate-800 bg-slate-900/60 backdrop-blur sticky top-0 z-50 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-tr from-blue-600 to-indigo-500 p-2.5 rounded-xl shadow-lg shadow-blue-500/20">
            <Network className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
              AgentMesh Studio <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-400 font-mono border border-blue-500/30">v3.0 P2P</span>
            </h1>
            <p className="text-xs text-slate-400">Decentralized Coordination Mesh & Enterprise Agent Studio</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-300 bg-slate-900 border border-slate-800 px-4 py-2 rounded-xl">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> Nostr Relay: Connected
            </span>
            <span className="text-slate-600">|</span>
            <span className="flex items-center gap-1.5">
              <HardDrive className="w-3.5 h-3.5 text-blue-400" /> IPFS Vault: Active
            </span>
            <span className="text-slate-600">|</span>
            <span className="flex items-center gap-1.5">
              <Coins className="w-3.5 h-3.5 text-yellow-400" /> 12,450 SATS
            </span>
          </div>

          <button 
            onClick={() => alert('AgentMesh Node initialized successfully on local P2P network.')}
            className="bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs px-4 py-2 rounded-xl transition shadow-lg shadow-blue-500/20 flex items-center gap-2"
          >
            <Sparkles className="w-3.5 h-3.5" /> Deploy Agent Node
          </button>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex-1 flex flex-col lg:flex-row">
        {/* Sidebar */}
        <aside className="w-full lg:w-64 border-r border-slate-800 bg-slate-900/40 p-4 space-y-2">
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider px-3 mb-2">Navigation</div>
          
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition ${activeTab === 'dashboard' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-400 hover:text-white hover:bg-slate-900'}`}
          >
            <Activity className="w-4 h-4" /> Mesh Dashboard
          </button>

          <button
            onClick={() => setActiveTab('apps')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition ${activeTab === 'apps' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-400 hover:text-white hover:bg-slate-900'}`}
          >
            <Layers className="w-4 h-4" /> Applications Suite
          </button>

          <button
            onClick={() => setActiveTab('a2a')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition ${activeTab === 'a2a' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-400 hover:text-white hover:bg-slate-900'}`}
          >
            <Workflow className="w-4 h-4" /> A2A Protocol & Logs
          </button>

          <button
            onClick={() => setActiveTab('vault')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition ${activeTab === 'vault' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-400 hover:text-white hover:bg-slate-900'}`}
          >
            <Database className="w-4 h-4" /> IPFS Vault & LLM
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition ${activeTab === 'settings' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-400 hover:text-white hover:bg-slate-900'}`}
          >
            <Settings className="w-4 h-4" /> Config & Security
          </button>

          <div className="pt-6">
            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider px-3 mb-2">Mesh Network Stats</div>
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 space-y-3 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Active Agents:</span>
                <span className="font-bold text-white font-mono">24 nodes</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Relay Latency:</span>
                <span className="font-bold text-emerald-400 font-mono">24ms</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">IPFS Pin Rate:</span>
                <span className="font-bold text-blue-400 font-mono">99.8%</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Content Area */}
        <main className="flex-1 p-6 lg:p-8 max-w-7xl overflow-y-auto">
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* Welcome banner */}
              <div className="bg-gradient-to-r from-slate-900 via-blue-950/40 to-slate-900 border border-slate-800 rounded-3xl p-8 relative overflow-hidden shadow-xl">
                <div className="relative z-10 max-w-2xl space-y-3">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                    <Zap className="w-3.5 h-3.5 text-blue-400" /> Decentralized Infrastructure Active
                  </span>
                  <h2 className="text-3xl font-black text-white tracking-tight">AgentMesh Pro Control Center</h2>
                  <p className="text-slate-300 text-sm leading-relaxed">
                    Coordinate autonomous agents across Nostr relay networks, manage cryptographic vaults on IPFS, and execute multi-good economic simulations with zero central servers.
                  </p>
                  <div className="flex items-center gap-3 pt-2">
                    <button 
                      onClick={() => setActiveTab('apps')} 
                      className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-5 py-3 rounded-xl transition shadow-lg shadow-blue-600/20 flex items-center gap-2"
                    >
                      Explore Applications <ArrowRight className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => setActiveTab('a2a')} 
                      className="bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs px-5 py-3 rounded-xl transition border border-slate-700"
                    >
                      View A2A Logs
                    </button>
                  </div>
                </div>
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl shadow-sm space-y-2">
                  <div className="flex items-center justify-between text-slate-400">
                    <span className="text-xs font-bold uppercase tracking-wider">Active Apps</span>
                    <Layers className="w-5 h-5 text-blue-400" />
                  </div>
                  <div className="text-2xl font-black text-white">6 Apps</div>
                  <p className="text-xs text-emerald-400 font-medium">All services online</p>
                </div>

                <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl shadow-sm space-y-2">
                  <div className="flex items-center justify-between text-slate-400">
                    <span className="text-xs font-bold uppercase tracking-wider">Nostr Relays</span>
                    <Radio className="w-5 h-5 text-purple-400" />
                  </div>
                  <div className="text-2xl font-black text-white">3 Relays</div>
                  <p className="text-xs text-purple-400 font-medium">Encrypted & P2P</p>
                </div>

                <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl shadow-sm space-y-2">
                  <div className="flex items-center justify-between text-slate-400">
                    <span className="text-xs font-bold uppercase tracking-wider">IPFS Vaults</span>
                    <Database className="w-5 h-5 text-blue-400" />
                  </div>
                  <div className="text-2xl font-black text-white">1.2 GB</div>
                  <p className="text-xs text-blue-400 font-medium">Pinned content</p>
                </div>

                <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl shadow-sm space-y-2">
                  <div className="flex items-center justify-between text-slate-400">
                    <span className="text-xs font-bold uppercase tracking-wider">LLM Provider</span>
                    <Cpu className="w-5 h-5 text-yellow-400" />
                  </div>
                  <div className="text-2xl font-black text-white">Gemini / OpenAI</div>
                  <p className="text-xs text-yellow-400 font-medium">Unified Gateway</p>
                </div>
              </div>

              {/* Quick App Launcher Cards */}
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Bot className="w-5 h-5 text-blue-400" /> Monorepo Applications
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div onClick={() => { setSelectedApp('newsletter'); setActiveTab('apps'); }} className="bg-slate-900/80 border border-slate-800 hover:border-blue-500/50 p-6 rounded-2xl cursor-pointer transition space-y-3 group">
                    <div className="flex items-center justify-between">
                      <div className="bg-blue-600/20 p-3 rounded-xl text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition">
                        <Newspaper className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-mono text-emerald-400">FastAPI + HTMX</span>
                    </div>
                    <h4 className="font-bold text-white text-base">Newsletter Filter</h4>
                    <p className="text-xs text-slate-400 leading-relaxed">Cognitive semantic RSS/IMAP newsletter filtering and article extraction.</p>
                  </div>

                  <div onClick={() => { setSelectedApp('podcast'); setActiveTab('apps'); }} className="bg-slate-900/80 border border-slate-800 hover:border-blue-500/50 p-6 rounded-2xl cursor-pointer transition space-y-3 group">
                    <div className="flex items-center justify-between">
                      <div className="bg-purple-600/20 p-3 rounded-xl text-purple-400 group-hover:bg-purple-600 group-hover:text-white transition">
                        <Mic className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-mono text-purple-400">P2P Pipeline</span>
                    </div>
                    <h4 className="font-bold text-white text-base">Podcast Generator</h4>
                    <p className="text-xs text-slate-400 leading-relaxed">Converts newsletters to Italian podcast episodes with multi-LLM & TTS.</p>
                  </div>

                  <div onClick={() => { setSelectedApp('econnet'); setActiveTab('apps'); }} className="bg-slate-900/80 border border-slate-800 hover:border-blue-500/50 p-6 rounded-2xl cursor-pointer transition space-y-3 group">
                    <div className="flex items-center justify-between">
                      <div className="bg-emerald-600/20 p-3 rounded-xl text-emerald-400 group-hover:bg-emerald-600 group-hover:text-white transition">
                        <BarChart3 className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-mono text-emerald-400">ABM Simulator</span>
                    </div>
                    <h4 className="font-bold text-white text-base">EconNet Simulator</h4>
                    <p className="text-xs text-slate-400 leading-relaxed">Agent-based economic simulator with RL consumers and Graeberian modes.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'apps' && (
            <div className="space-y-6">
              {/* App selector tabs */}
              <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-4">
                <button 
                  onClick={() => setSelectedApp('newsletter')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition ${selectedApp === 'newsletter' ? 'bg-blue-600 text-white' : 'bg-slate-900 text-slate-400 hover:text-white'}`}
                >
                  Newsletter Filter
                </button>
                <button 
                  onClick={() => setSelectedApp('podcast')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition ${selectedApp === 'podcast' ? 'bg-blue-600 text-white' : 'bg-slate-900 text-slate-400 hover:text-white'}`}
                >
                  Podcast Generator
                </button>
                <button 
                  onClick={() => setSelectedApp('econnet')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition ${selectedApp === 'econnet' ? 'bg-blue-600 text-white' : 'bg-slate-900 text-slate-400 hover:text-white'}`}
                >
                  EconNet Simulator
                </button>
                <button 
                  onClick={() => setSelectedApp('motedico')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition ${selectedApp === 'motedico' ? 'bg-blue-600 text-white' : 'bg-slate-900 text-slate-400 hover:text-white'}`}
                >
                  MoTeDico Collaboration
                </button>
                <button 
                  onClick={() => setSelectedApp('erpseed')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition ${selectedApp === 'erpseed' ? 'bg-blue-600 text-white' : 'bg-slate-900 text-slate-400 hover:text-white'}`}
                >
                  ERPSeed Enterprise Agent
                </button>
                <button 
                  onClick={() => setSelectedApp('proserver')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition ${selectedApp === 'proserver' ? 'bg-blue-600 text-white' : 'bg-slate-900 text-slate-400 hover:text-white'}`}
                >
                  AgentMesh Pro Server
                </button>
              </div>

              {/* Newsletter Filter View */}
              {selectedApp === 'newsletter' && (
                <div className="space-y-6">
                  <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                      <div>
                        <h3 className="text-xl font-bold text-white flex items-center gap-2">
                          <Newspaper className="text-blue-400 w-5 h-5" /> Cognitive Newsletter Filter
                        </h3>
                        <p className="text-xs text-slate-400 mt-1">Scan RSS feeds and IMAP inboxes with semantic AI filters.</p>
                      </div>
                      <button 
                        onClick={handleScanRSS}
                        disabled={scanStatus === 'scanning'}
                        className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition flex items-center gap-2 disabled:opacity-50"
                      >
                        {scanStatus === 'scanning' ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                        {scanStatus === 'scanning' ? 'Scanning Sources...' : 'Scan RSS Sources'}
                      </button>
                    </div>

                    {scanStatus === 'success' && (
                      <div className="bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-xs p-3 rounded-xl flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                        Scan completed! 3 new relevant articles ingested and scored.
                      </div>
                    )}

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm text-slate-300">
                        <thead className="bg-slate-950 text-xs uppercase text-slate-500 font-semibold">
                          <tr>
                            <th className="px-4 py-3">Title</th>
                            <th className="px-4 py-3">Source</th>
                            <th className="px-4 py-3">Relevance</th>
                            <th className="px-4 py-3">Date</th>
                            <th className="px-4 py-3 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800">
                          {articles.map((art) => (
                            <tr key={art.id} className="hover:bg-slate-900/50">
                              <td className="px-4 py-3 font-medium text-white">{art.title}</td>
                              <td className="px-4 py-3 text-xs text-slate-400 font-mono">{art.source}</td>
                              <td className="px-4 py-3">
                                <span className={`px-2 py-0.5 rounded text-xs font-bold ${art.score > 0.8 ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/30' : 'bg-slate-800 text-slate-300'}`}>
                                  {Math.round(art.score * 100)}%
                                </span>
                              </td>
                              <td className="px-4 py-3 text-xs text-slate-500">{art.date}</td>
                              <td className="px-4 py-3 text-right">
                                <button onClick={() => alert(`Exporting "${art.title}" to Podcast Generator pipeline...`)} className="text-xs bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white px-3 py-1.5 rounded-lg transition font-semibold">
                                  Send to Podcast
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* Podcast Generator View */}
              {selectedApp === 'podcast' && (
                <div className="space-y-6">
                  <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                      <div>
                        <h3 className="text-xl font-bold text-white flex items-center gap-2">
                          <Mic className="text-purple-400 w-5 h-5" /> Podcast Generator Pipeline
                        </h3>
                        <p className="text-xs text-slate-400 mt-1">Transform filtered articles into Italian podcast episodes using TTS and Nostr P2P.</p>
                      </div>
                      <button 
                        onClick={handleGeneratePodcast}
                        disabled={isGeneratingPodcast}
                        className="bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition flex items-center gap-2 disabled:opacity-50 shadow-lg shadow-purple-600/20"
                      >
                        {isGeneratingPodcast ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                        {isGeneratingPodcast ? 'Synthesizing Audio...' : 'Generate New Episode'}
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {podcastEpisodes.map((ep) => (
                        <div key={ep.id} className="bg-slate-950 border border-slate-800 p-5 rounded-2xl space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-mono text-purple-400">{ep.duration}</span>
                            <span className="text-xs bg-emerald-950 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/30 font-semibold">{ep.status}</span>
                          </div>
                          <h4 className="font-bold text-white text-sm">{ep.title}</h4>
                          <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs">
                            <span className="text-slate-400 flex items-center gap-1"><Coins className="w-3.5 h-3.5 text-yellow-400" /> {ep.sats} SATS earned</span>
                            <button onClick={() => alert(`Playing audio for ${ep.title}`)} className="text-blue-400 hover:text-blue-300 font-bold">Play Audio &rarr;</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* EconNet View */}
              {selectedApp === 'econnet' && (
                <div className="space-y-6">
                  <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                      <div>
                        <h3 className="text-xl font-bold text-white flex items-center gap-2">
                          <BarChart3 className="text-emerald-400 w-5 h-5" /> EconNet ABM Economic Simulator
                        </h3>
                        <p className="text-xs text-slate-400 mt-1">Multi-good agent-based simulation with RL consumers and Graeberian modes.</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <button 
                          onClick={() => setEconRunning(!econRunning)}
                          className={`text-xs font-bold px-4 py-2.5 rounded-xl transition flex items-center gap-2 ${econRunning ? 'bg-amber-600 text-white' : 'bg-emerald-600 hover:bg-emerald-500 text-white'}`}
                        >
                          <Play className="w-4 h-4" /> {econRunning ? 'Pause Simulation' : 'Run Simulation'}
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                        <span className="text-slate-400 text-xs font-bold uppercase">Ticks</span>
                        <div className="text-2xl font-black text-white mt-1 font-mono">{econTicks}</div>
                      </div>
                      <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                        <span className="text-slate-400 text-xs font-bold uppercase">Estimated GDP</span>
                        <div className="text-2xl font-black text-emerald-400 mt-1 font-mono">${econStats.gdp}</div>
                      </div>
                      <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                        <span className="text-slate-400 text-xs font-bold uppercase">Active Consumers</span>
                        <div className="text-2xl font-black text-blue-400 mt-1 font-mono">{econStats.agents}</div>
                      </div>
                      <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                        <span className="text-slate-400 text-xs font-bold uppercase">Mode</span>
                        <div className="text-sm font-bold text-purple-400 mt-2">{econStats.mode}</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* MoTeDico View */}
              {selectedApp === 'motedico' && (
                <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
                  <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <Globe className="text-sky-400 w-5 h-5" /> MoTeDico Collaboration Mesh
                  </h3>
                  <p className="text-xs text-slate-400">Decentralized project collaboration and advisory mesh across sovereign nodes.</p>
                  <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-3">
                    <span className="text-xs font-mono text-sky-400">Status: Active Peer Node</span>
                    <p className="text-sm text-slate-300">Connected to 12 decentralized peer nodes for advisory synchronization.</p>
                  </div>
                </div>
              )}

              {/* ERPSeed Enterprise Agent View */}
              {selectedApp === 'erpseed' && (
                <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
                  <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <ShieldCheck className="text-emerald-400 w-5 h-5" /> ERPSeed Enterprise Agent
                  </h3>
                  <p className="text-xs text-slate-400">Low-code enterprise agent with domain sub-agents, IPFS Vault, and FatturaPA XML builder.</p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                      <span className="text-xs text-slate-400 uppercase font-bold">Active Tenants</span>
                      <div className="text-lg font-bold text-white mt-1">8 Tenants</div>
                    </div>
                    <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                      <span className="text-xs text-slate-400 uppercase font-bold">Capabilities</span>
                      <div className="text-lg font-bold text-emerald-400 mt-1">CRM, Accounting, HR</div>
                    </div>
                    <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                      <span className="text-xs text-slate-400 uppercase font-bold">Bridge Status</span>
                      <div className="text-lg font-bold text-blue-400 mt-1">Nostr Relay Synced</div>
                    </div>
                  </div>
                </div>
              )}

              {/* AgentMesh Pro Server View */}
              {selectedApp === 'proserver' && (
                <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
                  <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <Server className="text-indigo-400 w-5 h-5" /> AgentMesh Pro REST API Server
                  </h3>
                  <p className="text-xs text-slate-400">Enterprise production AI agent REST API server with model gateway and PGVector persistence.</p>
                  <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 font-mono text-xs text-slate-300 space-y-2">
                    <div>POST /api/v1/orchestrator/run</div>
                    <div>GET /api/v1/gateway/models</div>
                    <div>GET /api/v1/persistence/status</div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'a2a' && (
            <div className="space-y-6">
              <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <Workflow className="text-blue-400 w-5 h-5" /> Agent-to-Agent (A2A) Protocol & Logs
                  </h3>
                  <span className="text-xs font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-500/30 px-3 py-1 rounded-full">
                    Real-time P2P Stream
                  </span>
                </div>
                <p className="text-xs text-slate-400">Decentralized execution logs of autonomous agents exchanging messages across Nostr relays.</p>

                <div className="space-y-3">
                  {logs.map((log, idx) => (
                    <div key={idx} className="bg-slate-950 border border-slate-800 p-4 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-slate-500">{log.timestamp}</span>
                        <span className="font-mono bg-blue-950 text-blue-300 px-2.5 py-1 rounded border border-blue-500/30">{log.sender}</span>
                        <span className="font-bold text-white">{log.action}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-slate-300">{log.details}</span>
                        <span className="px-2 py-0.5 rounded font-bold bg-emerald-950 text-emerald-400 border border-emerald-500/30">{log.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'vault' && (
            <div className="space-y-6">
              <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <Database className="text-blue-400 w-5 h-5" /> IPFS Content-Addressable Storage & LLM Gateway
                </h3>
                <p className="text-xs text-slate-400">Manage encrypted agent memory vaults on IPFS and configure unified LLM providers.</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4">
                    <h4 className="font-bold text-white text-sm flex items-center gap-2">
                      <HardDrive className="w-4 h-4 text-blue-400" /> IPFS Vault Configuration
                    </h4>
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between py-1 border-b border-slate-800">
                        <span className="text-slate-400">Provider:</span>
                        <span className="font-mono text-white">Pinata / Local Node</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-slate-800">
                        <span className="text-slate-400">Gateway URL:</span>
                        <span className="font-mono text-blue-300">https://ipfs.io/ipfs/</span>
                      </div>
                      <div className="flex justify-between py-1">
                        <span className="text-slate-400">Pinned Objects:</span>
                        <span className="font-mono text-emerald-400">342 CIDs</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4">
                    <h4 className="font-bold text-white text-sm flex items-center gap-2">
                      <Cpu className="w-4 h-4 text-yellow-400" /> LLM Model Gateway
                    </h4>
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between py-1 border-b border-slate-800">
                        <span className="text-slate-400">Default Model:</span>
                        <span className="font-mono text-white">Gemini 1.5 Flash / GPT-4o</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-slate-800">
                        <span className="text-slate-400">Fallback Provider:</span>
                        <span className="font-mono text-purple-300">Anthropic Claude 3.5</span>
                      </div>
                      <div className="flex justify-between py-1">
                        <span className="text-slate-400">Local Inference:</span>
                        <span className="font-mono text-emerald-400">Ollama (Enabled)</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <Settings className="text-blue-400 w-5 h-5" /> Environment & Security Settings
                </h3>
                <p className="text-xs text-slate-400">Configure Nostr private keys, gateway URLs, and API tokens.</p>

                <div className="space-y-4 text-xs">
                  <div>
                    <label className="block text-slate-400 font-bold mb-1">Nostr Private Key (nsec)</label>
                    <input type="password" readOnly value="nsec1qpz...7x9k" className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-300 font-mono" />
                  </div>
                  <div>
                    <label className="block text-slate-400 font-bold mb-1">Gemini API Key</label>
                    <input type="password" placeholder="AI Studio Gemini API Key" className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-300 font-mono" />
                  </div>
                  <div>
                    <label className="block text-slate-400 font-bold mb-1">IPFS Gateway URL</label>
                    <input type="text" defaultValue="https://ipfs.io" className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-300 font-mono" />
                  </div>
                  <button onClick={() => alert('Settings saved successfully!')} className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-5 py-2.5 rounded-xl transition">
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
