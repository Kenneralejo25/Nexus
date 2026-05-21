import React, { useState, useEffect } from 'react';
import { LayoutDashboard, CheckSquare, FileText, Cpu, Target, PanelLeftClose, PanelLeftOpen, ShieldCheck, Github } from 'lucide-react';
import Dashboard from './components/Dashboard';
import KanbanBoard from './components/KanbanBoard';
import DocManager from './components/DocManager';
import SystemMonitor from './components/SystemMonitor';
import OKRTracker from './components/OKRTracker';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  
  // Data States
  const [tasks, setTasks] = useState([]);
  const [docs, setDocs] = useState([]);
  const [okrs, setOkrs] = useState([]);
  const [telemetry, setTelemetry] = useState(null);

  // ----------------- FETCH API INTEGRATION -----------------
  
  // Fetch Tasks
  const fetchTasks = async () => {
    try {
      const res = await fetch('/api/tasks');
      const data = await res.json();
      if (data.success) setTasks(data.tasks);
    } catch (e) {
      console.warn('Backend tasks offline, loading from LocalStorage...');
      const local = localStorage.getItem('nexus_tasks');
      if (local) setTasks(JSON.parse(local));
    }
  };

  const handleCreateTask = async (taskData) => {
    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskData)
      });
      const data = await res.json();
      if (data.success) {
        setTasks(prev => [...prev, data.task]);
      }
    } catch (e) {
      const newT = { id: 'local_t_' + Date.now(), ...taskData };
      const updated = [...tasks, newT];
      setTasks(updated);
      localStorage.setItem('nexus_tasks', JSON.stringify(updated));
    }
  };

  const handleUpdateTask = async (taskId, updates) => {
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      const data = await res.json();
      if (data.success) {
        setTasks(prev => prev.map(t => t.id === taskId ? data.task : t));
      }
    } catch (e) {
      const updated = tasks.map(t => t.id === taskId ? { ...t, ...updates } : t);
      setTasks(updated);
      localStorage.setItem('nexus_tasks', JSON.stringify(updated));
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      const res = await fetch(`/api/tasks/${taskId}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setTasks(prev => prev.filter(t => t.id !== taskId));
      }
    } catch (e) {
      const updated = tasks.filter(t => t.id !== taskId);
      setTasks(updated);
      localStorage.setItem('nexus_tasks', JSON.stringify(updated));
    }
  };

  // Fetch Documents
  const fetchDocs = async () => {
    try {
      const res = await fetch('/api/docs');
      const data = await res.json();
      if (data.success) setDocs(data.docs);
    } catch (e) {
      console.warn('Backend documents offline, loading from LocalStorage...');
      const local = localStorage.getItem('nexus_docs');
      if (local) setDocs(JSON.parse(local));
    }
  };

  const handleCreateDoc = async (docData) => {
    try {
      const res = await fetch('/api/docs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(docData)
      });
      const data = await res.json();
      if (data.success) {
        setDocs(prev => [...prev, data.doc]);
      }
    } catch (e) {
      const newD = { id: 'local_d_' + Date.now(), updatedAt: new Date().toISOString(), ...docData };
      const updated = [...docs, newD];
      setDocs(updated);
      localStorage.setItem('nexus_docs', JSON.stringify(updated));
    }
  };

  const handleUpdateDoc = async (docId, updates) => {
    try {
      const res = await fetch(`/api/docs/${docId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      const data = await res.json();
      if (data.success) {
        setDocs(prev => prev.map(d => d.id === docId ? data.doc : d));
      }
    } catch (e) {
      const updated = docs.map(d => d.id === docId ? { ...d, ...updates, updatedAt: new Date().toISOString() } : d);
      setDocs(updated);
      localStorage.setItem('nexus_docs', JSON.stringify(updated));
    }
  };

  const handleDeleteDoc = async (docId) => {
    try {
      const res = await fetch(`/api/docs/${docId}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setDocs(prev => prev.filter(d => d.id !== docId));
      }
    } catch (e) {
      const updated = docs.filter(d => d.id !== docId);
      setDocs(updated);
      localStorage.setItem('nexus_docs', JSON.stringify(updated));
    }
  };

  // Fetch OKRs
  const fetchOkrs = async () => {
    try {
      const res = await fetch('/api/okrs');
      const data = await res.json();
      if (data.success) setOkrs(data.okrs);
    } catch (e) {
      console.warn('Backend OKRs offline, loading from LocalStorage...');
      const local = localStorage.getItem('nexus_okrs');
      if (local) setOkrs(JSON.parse(local));
    }
  };

  const handleUpdateOkr = async (okrId, progress) => {
    try {
      const res = await fetch(`/api/okrs/${okrId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ progress })
      });
      const data = await res.json();
      if (data.success) {
        setOkrs(prev => prev.map(o => o.id === okrId ? data.okr : o));
      }
    } catch (e) {
      const updated = okrs.map(o => o.id === okrId ? { ...o, progress } : o);
      setOkrs(updated);
      localStorage.setItem('nexus_okrs', JSON.stringify(updated));
    }
  };

  // Poll Telemetry
  const fetchTelemetry = async () => {
    try {
      const res = await fetch('/api/telemetry');
      const data = await res.json();
      if (data.success) setTelemetry(data);
    } catch (e) {
      // Mock local telemetry if server endpoint is not running
      setTelemetry({
        system: {
          platform: 'Windows/Linux (Local)',
          release: '10.0',
          architecture: 'x64',
          uptimeSeconds: Math.round(performance.now() / 1000),
          hostname: 'LOCAL_DEV_STATION'
        },
        cpu: {
          model: 'AMD Ryzen / Intel Core',
          cores: 8,
          usagePercent: Math.round(15 + Math.random() * 20)
        },
        memory: {
          totalGB: '16.00',
          usedGB: '6.40',
          freeGB: '9.60',
          usagePercent: 40
        },
        network: {
          latencyMs: 14,
          rxMbps: parseFloat((2 + Math.random() * 3).toFixed(2)),
          txMbps: parseFloat((0.5 + Math.random()).toFixed(2))
        }
      });
    }
  };

  // Synchronize on bootstrap
  useEffect(() => {
    fetchTasks();
    fetchDocs();
    fetchOkrs();
    
    // First telemetry scan
    fetchTelemetry();
    // Telemetry polling loop (every 3 seconds)
    const telemetryInterval = setInterval(fetchTelemetry, 3000);
    return () => clearInterval(telemetryInterval);
  }, []);

  const menuItems = [
    { id: 'dashboard', name: 'Dashboard SaaS', icon: LayoutDashboard },
    { id: 'kanban', name: 'Tablero Kanban', icon: CheckSquare },
    { id: 'docs', name: 'Notas & Documentos', icon: FileText },
    { id: 'monitor', name: 'Monitor Servidor', icon: Cpu },
    { id: 'okr', name: 'Metas OKRs', icon: Target }
  ];

  return (
    <div className="flex h-screen bg-[#09090e] overflow-hidden font-sans">
      {/* Sidebar navigation */}
      <aside className={`bg-[#0d0d17] border-r border-white/5 transition-all duration-300 flex flex-col z-30 shrink-0 ${
        sidebarOpen ? 'w-64' : 'w-20'
      }`}>
        {/* Brand header */}
        <div className="h-16 flex items-center justify-between px-5 border-b border-white/5">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-9 h-9 rounded-lg bg-indigo-950/80 flex items-center justify-center text-indigo-400 border border-indigo-800/40 shrink-0">
              <Target className="w-5 h-5" />
            </div>
            {sidebarOpen && (
              <div className="leading-none">
                <span className="font-bold text-slate-100 text-sm tracking-wide block">Nexus Suite</span>
                <span className="text-[9px] font-bold text-indigo-400 tracking-widest uppercase">Smart Workspace</span>
              </div>
            )}
          </div>
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-slate-500 hover:text-slate-300 p-1.5 hover:bg-slate-900 rounded-lg transition-all"
          >
            {sidebarOpen ? <PanelLeftClose className="w-4.5 h-4.5" /> : <PanelLeftOpen className="w-4.5 h-4.5" />}
          </button>
        </div>

        {/* Sidebar Nav links */}
        <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all group ${
                  isActive 
                    ? 'bg-indigo-950/60 border border-indigo-900/40 text-indigo-400' 
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <Icon className={`w-4.5 h-4.5 shrink-0 ${isActive ? 'text-indigo-400' : 'text-slate-400 group-hover:text-slate-350'}`} />
                  {sidebarOpen && <span>{item.name}</span>}
                </div>
              </button>
            );
          })}
        </nav>

        {/* Client User tag */}
        <div className="p-4 border-t border-white/5 text-[10px] text-slate-550 font-mono text-center flex flex-col gap-1.5">
          {sidebarOpen ? (
            <>
              <div className="flex items-center justify-center gap-1.5 text-indigo-400 bg-indigo-950/20 border border-indigo-900/30 rounded py-1 mb-1 font-bold">
                <ShieldCheck className="w-4 h-4" /> SECURE CONSOLE
              </div>
              <p>Windows AWS EC2 Hostable</p>
              <a href="https://github.com" target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1 hover:text-slate-300 transition-colors font-sans mt-0.5">
                <Github className="w-3.5 h-3.5" /> Windows Deploy
              </a>
            </>
          ) : (
            <div className="flex justify-center text-slate-500">
              <ShieldCheck className="w-4 h-4" />
            </div>
          )}
        </div>
      </aside>

      {/* Main content frame */}
      <main className="flex-1 flex flex-col overflow-hidden bg-[#09090e]">
        {/* Top telemetry status header */}
        <header className="h-16 bg-[#0c0c14] border-b border-white/5 flex items-center justify-between px-6 z-20 shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-semibold font-mono">NEXUS /</span>
            <span className="text-xs text-slate-300 font-bold uppercase tracking-wider">
              {menuItems.find(m => m.id === activeTab)?.name}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-mono text-slate-500">HOST: AWS_WINDOWS_SERVER_2022</span>
            <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
          </div>
        </header>

        {/* Dynamic screen display */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8">
          <div className="max-w-7xl mx-auto h-full">
            {activeTab === 'dashboard' && (
              <Dashboard 
                setActiveTab={setActiveTab} 
                tasks={tasks}
                docs={docs}
                okrs={okrs}
                telemetry={telemetry}
              />
            )}
            {activeTab === 'kanban' && (
              <KanbanBoard 
                tasks={tasks}
                onCreateTask={handleCreateTask}
                onUpdateTask={handleUpdateTask}
                onDeleteTask={handleDeleteTask}
              />
            )}
            {activeTab === 'docs' && (
              <DocManager 
                docs={docs}
                onCreateDoc={handleCreateDoc}
                onUpdateDoc={handleUpdateDoc}
                onDeleteDoc={handleDeleteDoc}
              />
            )}
            {activeTab === 'monitor' && (
              <SystemMonitor 
                telemetry={telemetry} 
              />
            )}
            {activeTab === 'okr' && (
              <OKRTracker 
                okrs={okrs}
                onUpdateOkr={handleUpdateOkr}
              />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
