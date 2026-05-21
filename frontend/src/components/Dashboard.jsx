import React from 'react';
import { LayoutDashboard, CheckSquare, FileText, Cpu, Target, ArrowRight, Play, AlertCircle } from 'lucide-react';

export default function Dashboard({ setActiveTab, tasks, docs, okrs, telemetry }) {
  // Statistics
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'done').length;
  const inProgressTasks = tasks.filter(t => t.status === 'in-progress').length;
  const taskCompletionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const totalDocs = docs.length;
  const avgOkrProgress = okrs.length > 0 ? Math.round(okrs.reduce((acc, curr) => acc + curr.progress, 0) / okrs.length) : 0;

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-nexus-card/45 border border-white/5 rounded-xl p-5 gap-4 glass-card relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl"></div>
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-500 bg-clip-text text-transparent">Panel Nexus Workspace</h1>
          <p className="text-slate-400 text-xs mt-1">SaaS de Productividad Inteligente & Monitoreo del Servidor Windows AWS EC2</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-[#12121e]/80 border border-white/5 px-3 py-1.5 rounded-lg text-xs font-mono flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
            <span className="text-slate-300">SERVER ONLINE</span>
          </div>
        </div>
      </div>

      {/* Overview Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Tasks */}
        <div className="glass-card p-5 rounded-xl border border-white/5 relative group hover:border-indigo-500/30 transition-all duration-300">
          <div className="flex justify-between items-start">
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Tareas Kanban</span>
            <CheckSquare className="w-5 h-5 text-indigo-400" />
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-100">{completedTasks}/{totalTasks}</span>
            <span className="text-xs text-slate-500">completadas</span>
          </div>
          <div className="w-full bg-slate-900 h-1.5 rounded-full mt-4 overflow-hidden">
            <div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: `${taskCompletionRate}%` }}></div>
          </div>
          <button 
            onClick={() => setActiveTab('kanban')}
            className="mt-4 text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1 group/btn"
          >
            Ver tablero <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
          </button>
        </div>

        {/* Card 2: Documents */}
        <div className="glass-card p-5 rounded-xl border border-white/5 relative group hover:border-pink-500/30 transition-all duration-300">
          <div className="flex justify-between items-start">
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Documentos Base</span>
            <FileText className="w-5 h-5 text-pink-400" />
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-100">{totalDocs}</span>
            <span className="text-xs text-slate-500">archivos activos</span>
          </div>
          <div className="mt-6">
            <span className="text-[10px] text-pink-400/80 bg-pink-950/20 border border-pink-900/30 rounded px-2 py-0.5">
              Knowledge Base Activa
            </span>
          </div>
          <button 
            onClick={() => setActiveTab('docs')}
            className="mt-4 text-xs text-pink-400 hover:text-pink-300 font-semibold flex items-center gap-1 group/btn"
          >
            Abrir notas <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
          </button>
        </div>

        {/* Card 3: OKRs */}
        <div className="glass-card p-5 rounded-xl border border-white/5 relative group hover:border-purple-500/30 transition-all duration-300">
          <div className="flex justify-between items-start">
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Cumplimiento OKRs</span>
            <Target className="w-5 h-5 text-purple-400" />
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-100">{avgOkrProgress}%</span>
            <span className="text-xs text-slate-500">promedio general</span>
          </div>
          <div className="w-full bg-slate-900 h-1.5 rounded-full mt-4 overflow-hidden">
            <div className="bg-purple-500 h-1.5 rounded-full" style={{ width: `${avgOkrProgress}%` }}></div>
          </div>
          <button 
            onClick={() => setActiveTab('okr')}
            className="mt-4 text-xs text-purple-400 hover:text-purple-300 font-semibold flex items-center gap-1 group/btn"
          >
            Ver Objetivos <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
          </button>
        </div>

        {/* Card 4: System Monitor */}
        <div className="glass-card p-5 rounded-xl border border-white/5 relative group hover:border-indigo-500/30 transition-all duration-300">
          <div className="flex justify-between items-start">
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Carga CPU AWS EC2</span>
            <Cpu className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-100">
              {telemetry && telemetry.cpu ? telemetry.cpu.usagePercent : '...'}%
            </span>
            <span className="text-xs text-slate-500">en uso</span>
          </div>
          <div className="w-full bg-slate-900 h-1.5 rounded-full mt-4 overflow-hidden">
            <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: `${telemetry && telemetry.cpu ? telemetry.cpu.usagePercent : 0}%` }}></div>
          </div>
          <button 
            onClick={() => setActiveTab('monitor')}
            className="mt-4 text-xs text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1 group/btn"
          >
            Monitorear Host <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </div>

      {/* Main dashboard widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tasks feed (2/3 width) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card p-6 rounded-xl border border-white/5 relative overflow-hidden">
            <h2 className="text-base font-bold text-slate-100 mb-4 flex items-center gap-2">
              <CheckSquare className="w-5 h-5 text-indigo-400" />
              Tareas en Progreso y Pendientes
            </h2>

            <div className="divide-y divide-slate-850 space-y-2.5">
              {tasks.filter(t => t.status !== 'done').slice(0, 4).map((task) => (
                <div 
                  key={task.id}
                  className="bg-[#12121e]/50 border border-white/5 hover:border-white/10 rounded-lg p-4 transition-all flex justify-between items-center group cursor-pointer"
                  onClick={() => setActiveTab('kanban')}
                >
                  <div>
                    <h4 className="text-xs font-semibold text-slate-200">{task.title}</h4>
                    <p className="text-[10px] text-slate-400 mt-1 max-w-lg truncate">{task.description}</p>
                    <div className="flex gap-2 mt-2">
                      <span className="text-[9px] bg-slate-900 border border-white/5 text-slate-400 px-2 py-0.5 rounded font-mono font-bold uppercase">
                        {task.category}
                      </span>
                      <span className={`text-[9px] px-2 py-0.5 rounded font-bold uppercase ${
                        task.priority === 'high' ? 'bg-rose-950/30 text-rose-400 border border-rose-900/30' :
                        task.priority === 'medium' ? 'bg-amber-950/30 text-amber-400 border border-amber-900/30' :
                        'bg-slate-950/30 text-slate-400 border border-slate-900/30'
                      }`}>
                        Prioridad {task.priority}
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] text-indigo-400 border border-indigo-900/30 bg-indigo-950/20 rounded px-2.5 py-1 font-bold group-hover:bg-indigo-950 group-hover:border-indigo-500/50 transition-all shrink-0">
                    Ir
                  </span>
                </div>
              ))}

              {tasks.filter(t => t.status !== 'done').length === 0 && (
                <div className="text-center py-8 text-slate-500 text-xs">
                  ¡Felicidades! No hay tareas pendientes en este momento.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Telemetry info card (1/3 width) */}
        <div className="space-y-6">
          <div className="glass-card p-6 rounded-xl border border-white/5 space-y-4">
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Cpu className="w-5 h-5 text-indigo-400" />
              Estado del Servidor AWS
            </h2>

            {telemetry && telemetry.system ? (
              <div className="space-y-3.5 font-mono text-[11px] leading-relaxed">
                <div className="flex justify-between items-center border-b border-white/5 pb-2">
                  <span className="text-slate-400">Sistema Operativo</span>
                  <span className="text-slate-200 capitalize font-bold">{telemetry.system.platform} ({telemetry.system.architecture})</span>
                </div>
                <div className="flex justify-between items-center border-b border-white/5 pb-2">
                  <span className="text-slate-400">Nombre del Host</span>
                  <span className="text-slate-200 font-bold truncate max-w-[140px] block">{telemetry.system.hostname}</span>
                </div>
                <div className="flex justify-between items-center border-b border-white/5 pb-2">
                  <span className="text-slate-400">Memoria Usada</span>
                  <span className="text-slate-200 font-bold">{telemetry.memory.usedGB} / {telemetry.memory.totalGB} GB</span>
                </div>
                <div className="flex justify-between items-center border-b border-white/5 pb-2">
                  <span className="text-slate-400">Porcentaje Memoria</span>
                  <span className="text-slate-200 font-bold">{telemetry.memory.usagePercent}%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Latencia de Red</span>
                  <span className="text-indigo-400 font-bold">{telemetry.network.latencyMs} ms</span>
                </div>
              </div>
            ) : (
              <div className="py-6 text-center text-slate-500 text-xs flex flex-col items-center justify-center gap-2">
                <AlertCircle className="w-5 h-5 text-slate-600 animate-spin" />
                Cargando telemetría del host AWS...
              </div>
            )}
            
            <div className="bg-[#12121e]/80 border border-white/5 rounded-lg p-3 flex gap-2.5 items-start">
              <AlertCircle className="w-4.5 h-4.5 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <span className="text-[10px] text-amber-400 font-bold block uppercase tracking-wide">AWS Free Tier Limits</span>
                <p className="text-[10px] text-slate-400 leading-normal mt-0.5">
                  Esta instancia dispone de 1 vCPU y 1 GB de RAM. Mantenga optimizados los hilos del servidor.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
