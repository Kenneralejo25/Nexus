import React, { useState, useEffect } from 'react';
import { Cpu, Activity, HardDrive, Network, Server, Clock, AlertTriangle } from 'lucide-react';

export default function SystemMonitor({ telemetry }) {
  const [cpuHistory, setCpuHistory] = useState(Array(15).fill(10));
  const [memHistory, setMemHistory] = useState(Array(15).fill(40));
  const [netRxHistory, setNetRxHistory] = useState(Array(15).fill(2));
  
  useEffect(() => {
    if (telemetry) {
      setCpuHistory(prev => [...prev.slice(1), telemetry.cpu.usagePercent]);
      setMemHistory(prev => [...prev.slice(1), telemetry.memory.usagePercent]);
      setNetRxHistory(prev => [...prev.slice(1), telemetry.network.rxMbps]);
    }
  }, [telemetry]);

  // Helper to compile SVG Path from history array
  const generateSvgPath = (history, maxVal = 100) => {
    const width = 500;
    const height = 150;
    const pointsCount = history.length;
    const stepX = width / (pointsCount - 1);
    
    // Convert history values to SVG coordinate strings
    const coords = history.map((val, idx) => {
      const x = idx * stepX;
      // Reverse Y since SVG 0 is at top
      const y = height - (val / maxVal) * (height - 20) - 10;
      return `${x},${y}`;
    });

    const linePath = `M ${coords.join(' L ')}`;
    // Close polygon at the bottom for gradient fill
    const areaPath = `${linePath} L ${width},${height} L 0,${height} Z`;

    return { linePath, areaPath };
  };

  const cpuPaths = generateSvgPath(cpuHistory, 100);
  const memPaths = generateSvgPath(memHistory, 100);
  const netPaths = generateSvgPath(netRxHistory, 10); // scale up to 10 Mbps

  // Format uptime (seconds -> H:M:S)
  const formatUptime = (sec) => {
    if (!sec) return '0h 0m';
    const hrs = Math.floor(sec / 3600);
    const mins = Math.floor((sec % 3600) / 60);
    return `${hrs}h ${mins}m`;
  };

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-nexus-card/45 border border-white/5 p-5 rounded-xl gap-4 glass-card">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Activity className="w-5 h-5 text-indigo-400" />
            Monitor del Sistema en Tiempo Real
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">Servicio de telemetría analítico que inspecciona la carga física de la instancia de AWS EC2.</p>
        </div>
      </div>

      {telemetry ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Charts area (2/3 width) */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* CPU Chart */}
            <div className="glass-card p-5 rounded-xl border border-white/5 space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-slate-200 flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-indigo-400" /> Utilización del CPU ({telemetry.cpu.usagePercent}%)
                </span>
                <span className="text-[10px] font-mono text-slate-500">{telemetry.cpu.cores} Hilos / {telemetry.cpu.model.split('@')[0]}</span>
              </div>
              
              <div className="h-[150px] w-full bg-[#08080f]/80 rounded-lg relative overflow-hidden border border-white/5 chart-grid">
                <svg className="w-full h-full" viewBox="0 0 500 150" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="cpuGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6366f1" stopOpacity="0.4" />
                      <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  
                  {/* Fill Area */}
                  <path d={cpuPaths.areaPath} fill="url(#cpuGrad)" />
                  
                  {/* Line Stroke */}
                  <path
                    d={cpuPaths.linePath}
                    fill="none"
                    stroke="#6366f1"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>

            {/* RAM Memory Chart */}
            <div className="glass-card p-5 rounded-xl border border-white/5 space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-slate-200 flex items-center gap-2">
                  <HardDrive className="w-4 h-4 text-pink-400" /> Carga de Memoria RAM ({telemetry.memory.usagePercent}%)
                </span>
                <span className="text-[10px] font-mono text-slate-500">{telemetry.memory.usedGB} GB de {telemetry.memory.totalGB} GB Usados</span>
              </div>
              
              <div className="h-[150px] w-full bg-[#08080f]/80 rounded-lg relative overflow-hidden border border-white/5 chart-grid">
                <svg className="w-full h-full" viewBox="0 0 500 150" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="memGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#ec4899" stopOpacity="0.4" />
                      <stop offset="100%" stopColor="#ec4899" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  
                  {/* Fill Area */}
                  <path d={memPaths.areaPath} fill="url(#memGrad)" />
                  
                  {/* Line Stroke */}
                  <path
                    d={memPaths.linePath}
                    fill="none"
                    stroke="#ec4899"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>

          </div>

          {/* Infrastructure Metrics Details (1/3 width) */}
          <div className="space-y-6">
            
            {/* Host Details Card */}
            <div className="glass-card p-5 rounded-xl border border-white/5 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <Server className="w-4.5 h-4.5 text-indigo-400" />
                Especificaciones del Host
              </h3>
              
              <div className="space-y-3 font-mono text-[10px] leading-relaxed">
                <div className="flex justify-between items-center border-b border-white/5 pb-2">
                  <span className="text-slate-500">Plataforma</span>
                  <span className="text-slate-300 font-bold uppercase">{telemetry.system.platform}</span>
                </div>
                <div className="flex justify-between items-center border-b border-white/5 pb-2">
                  <span className="text-slate-500">Kernel Release</span>
                  <span className="text-slate-350">{telemetry.system.release}</span>
                </div>
                <div className="flex justify-between items-center border-b border-white/5 pb-2">
                  <span className="text-slate-500">Arquitectura</span>
                  <span className="text-slate-350">{telemetry.system.architecture}</span>
                </div>
                <div className="flex justify-between items-center border-b border-white/5 pb-2">
                  <span className="text-slate-500">Host name</span>
                  <span className="text-indigo-400 truncate max-w-[130px] block">{telemetry.system.hostname}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> Uptime</span>
                  <span className="text-emerald-400 font-bold">{formatUptime(telemetry.system.uptimeSeconds)}</span>
                </div>
              </div>
            </div>

            {/* Network bandwidth diagnostics card */}
            <div className="glass-card p-5 rounded-xl border border-white/5 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <Network className="w-4.5 h-4.5 text-pink-400" />
                Tránsito de Datos
              </h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-[#0c0c14] border border-white/5 rounded-lg p-3 text-center">
                  <span className="block text-[8px] text-slate-400 uppercase tracking-wider">Bajada (RX)</span>
                  <span className="text-sm font-bold text-slate-200 mt-1 block">{telemetry.network.rxMbps} Mbps</span>
                </div>
                <div className="bg-[#0c0c14] border border-white/5 rounded-lg p-3 text-center">
                  <span className="block text-[8px] text-slate-400 uppercase tracking-wider">Subida (TX)</span>
                  <span className="text-sm font-bold text-slate-200 mt-1 block">{telemetry.network.txMbps} Mbps</span>
                </div>
              </div>
              
              <div className="h-[70px] bg-[#08080f]/80 rounded border border-white/5 relative overflow-hidden chart-grid">
                <svg className="w-full h-full" viewBox="0 0 500 150" preserveAspectRatio="none">
                  <path d={netPaths.areaPath} fill="rgba(236, 72, 153, 0.1)" />
                  <path d={netPaths.linePath} fill="none" stroke="#ec4899" strokeWidth="2" />
                </svg>
              </div>
            </div>

            {/* Load Warning threshold */}
            <div className="bg-amber-950/20 border border-amber-900/30 rounded-xl p-4 flex gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <span className="text-[10px] text-amber-400 font-bold block uppercase tracking-wide">Límite de Instancia Virtual</span>
                <p className="text-[10px] text-slate-400 leading-normal mt-0.5">
                  Las CPUs virtuales del Free Tier sufren de limitaciones (throttling) si la carga continua supera el 60% por más de 10 minutos.
                </p>
              </div>
            </div>

          </div>
        </div>
      ) : (
        <div className="glass-card rounded-xl border border-white/5 p-16 text-center flex flex-col items-center justify-center min-h-[350px]">
          <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <span className="text-xs text-slate-500 font-mono">Conectando con la API de telemetría en AWS Windows Server...</span>
        </div>
      )}
    </div>
  );
}
