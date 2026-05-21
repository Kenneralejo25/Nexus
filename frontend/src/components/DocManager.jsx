import React, { useState } from 'react';
import { FileText, Plus, Save, Trash2, BookOpen, Download, HelpCircle, ArrowRight } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function DocManager({ docs, onCreateDoc, onUpdateDoc, onDeleteDoc }) {
  const [activeDocId, setActiveDocId] = useState(docs[0]?.id || null);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editCategory, setEditCategory] = useState('');

  const activeDoc = docs.find(d => d.id === activeDocId) || null;

  // Template contents
  const docTemplates = {
    charter: {
      title: 'Acta de Constitución del Proyecto',
      category: 'Proyectos',
      content: '# Acta de Constitución del Proyecto: [Nombre]\n\n**Fecha**: ' + new Date().toLocaleDateString() + '\n**Líder de Proyecto**: Antigravity\n\n## 1. Objetivos del Proyecto\n*   [Objetivo 1]\n*   [Objetivo 2]\n\n## 2. Alcance\nDetalles del alcance del proyecto...\n\n## 3. Roles y Responsabilidades\n*   **Patrocinador**: [Nombre]\n*   **Líder**: [Nombre]\n*   **Equipo**: [Nombres]'
    },
    awsLog: {
      title: 'Registro de Configuración AWS EC2',
      category: 'Infraestructura',
      content: '# Bitácora de Configuración de Servidor AWS EC2\n\n**ID de Instancia**: i-0ef198a287c88b9\n**SO**: Windows Server 2022 / Ubuntu 22.04 LTS\n**IP Pública**: [IP]\n\n## Servicios Configurados\n1.  **Node.js Runtime v20.x**\n2.  **PM2 Daemon Manager**\n3.  **Firewall Local (Port Openings)**: Puertos 80, 3000, 5000 habilitados en AWS Console.'
    },
    meeting: {
      title: 'Minuta de Reunión Semanal',
      category: 'Minutas',
      content: '# Minuta de Reunión de Seguimiento\n\n**Fecha**: ' + new Date().toLocaleDateString() + '\n**Participantes**: [Equipo]\n\n## Puntos Tratados\n*   Revisión del estado de los Security Groups en AWS.\n*   Comprobación de métricas de telemetría de CPU y memoria en Windows.\n\n## Compromisos Adquiridos\n-   [Nombre] abrirá los puertos 3000 y 5000 en producción.'
    }
  };

  const loadTemplate = (key) => {
    const template = docTemplates[key];
    setEditTitle(template.title);
    setEditCategory(template.category);
    setEditContent(template.content);
    setIsEditing(true);
    setActiveDocId(null); // Deselect active doc
  };

  const handleStartCreate = () => {
    setEditTitle('Documento sin Título');
    setEditCategory('General');
    setEditContent('# Nuevo Documento\n\nEscribe aquí tu contenido en Markdown...');
    setIsEditing(true);
    setActiveDocId(null);
  };

  const handleStartEdit = () => {
    if (!activeDoc) return;
    setEditTitle(activeDoc.title);
    setEditCategory(activeDoc.category);
    setEditContent(activeDoc.content);
    setIsEditing(true);
  };

  const handleSave = () => {
    if (!editTitle.trim()) return;

    if (activeDocId) {
      // Edit existing
      onUpdateDoc(activeDocId, {
        title: editTitle,
        category: editCategory,
        content: editContent
      });
      confetti({ particleCount: 30, spread: 40 });
    } else {
      // Create new
      onCreateDoc({
        title: editTitle,
        category: editCategory,
        content: editContent
      });
    }
    setIsEditing(false);
  };

  const handleDelete = (id) => {
    onDeleteDoc(id);
    setActiveDocId(docs[0]?.id || null);
    setIsEditing(false);
  };

  const downloadTxt = () => {
    if (!activeDoc) return;
    const blob = new Blob([activeDoc.content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeDoc.title.toLowerCase().replace(/\s+/g, '_')}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-nexus-card/45 border border-white/5 p-5 rounded-xl gap-4 glass-card">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-400" />
            Gestor de Documentos y Conocimiento (Wiki)
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">Base de conocimientos corporativa integrada con plantillas de infraestructura cloud y actas.</p>
        </div>
        <button
          onClick={handleStartCreate}
          className="bg-indigo-600 hover:bg-indigo-500 text-slate-100 font-bold px-4 py-2 rounded text-xs transition-all flex items-center gap-1.5 shrink-0 self-stretch md:self-auto justify-center"
        >
          <Plus className="w-4 h-4" /> Nuevo Documento
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left column: templates & document list */}
        <div className="lg:col-span-1 space-y-6">
          {/* Templates list */}
          <div className="glass-card p-4 rounded-xl border border-white/5 space-y-3">
            <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Plantillas rápidas</h3>
            <div className="space-y-2">
              <button
                onClick={() => loadTemplate('charter')}
                className="w-full text-left bg-slate-900/60 border border-white/5 hover:border-white/10 rounded p-2.5 text-xs text-slate-300 hover:text-slate-200 transition-all font-sans leading-relaxed"
              >
                📝 Acta de Constitución
              </button>
              <button
                onClick={() => loadTemplate('awsLog')}
                className="w-full text-left bg-slate-900/60 border border-white/5 hover:border-white/10 rounded p-2.5 text-xs text-slate-300 hover:text-slate-200 transition-all font-sans leading-relaxed"
              >
                ⚙️ Bitácora Config AWS
              </button>
              <button
                onClick={() => loadTemplate('meeting')}
                className="w-full text-left bg-slate-900/60 border border-white/5 hover:border-white/10 rounded p-2.5 text-xs text-slate-300 hover:text-slate-200 transition-all font-sans leading-relaxed"
              >
                👥 Minuta de Reunión
              </button>
            </div>
          </div>

          {/* Documents directories */}
          <div className="glass-card p-4 rounded-xl border border-white/5 space-y-3">
            <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Mis Documentos</h3>
            <div className="space-y-1.5 max-h-[250px] overflow-y-auto pr-1">
              {docs.map((d) => (
                <div
                  key={d.id}
                  onClick={() => {
                    setActiveDocId(d.id);
                    setIsEditing(false);
                  }}
                  className={`w-full text-left rounded px-3 py-2 cursor-pointer transition-all flex items-center justify-between text-xs ${
                    activeDocId === d.id && !isEditing
                      ? 'bg-indigo-950/40 border border-indigo-900/50 text-indigo-400 font-bold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'
                  }`}
                >
                  <span className="truncate pr-2">{d.title}</span>
                  <span className="text-[8px] bg-slate-900 border border-white/5 px-1.5 py-0.5 rounded uppercase shrink-0 text-slate-500 font-mono">
                    {d.category}
                  </span>
                </div>
              ))}

              {docs.length === 0 && (
                <div className="text-center py-6 text-slate-650 text-xs font-mono">
                  No hay documentos creados.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right column: viewing or editing documents */}
        <div className="lg:col-span-3">
          {isEditing ? (
            /* Document Editor View */
            <div className="glass-card rounded-xl border border-white/5 overflow-hidden flex flex-col h-[520px]">
              <div className="bg-slate-950 px-5 py-3 border-b border-white/5 flex items-center justify-between gap-3">
                <span className="text-xs font-mono font-bold text-slate-400">Editor de Contenidos</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setIsEditing(false)}
                    className="bg-slate-900 hover:bg-slate-850 border border-white/5 text-[10px] text-slate-400 font-bold px-3 py-1.5 rounded transition-all"
                  >
                    Descartar
                  </button>
                  <button
                    onClick={handleSave}
                    className="bg-indigo-600 hover:bg-indigo-500 text-slate-100 text-[10px] font-bold px-4 py-1.5 rounded transition-all flex items-center gap-1"
                  >
                    <Save className="w-3.5 h-3.5" /> Guardar
                  </button>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col gap-4">
                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <label className="block text-[9px] text-slate-400 uppercase tracking-wider mb-1">Título del Documento</label>
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="w-full bg-[#12121e] border border-white/5 focus:border-indigo-500 rounded px-3 py-2 text-xs font-bold text-slate-200 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] text-slate-400 uppercase tracking-wider mb-1">Categoría</label>
                    <input
                      type="text"
                      value={editCategory}
                      onChange={(e) => setEditCategory(e.target.value)}
                      className="w-full bg-[#12121e] border border-white/5 focus:border-indigo-500 rounded px-3 py-2 text-xs font-mono text-slate-200 outline-none"
                    />
                  </div>
                </div>

                <div className="flex-1 flex flex-col">
                  <label className="block text-[9px] text-slate-400 uppercase tracking-wider mb-1">Cuerpo (Formato Markdown / Texto)</label>
                  <textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className="w-full flex-1 bg-[#12121e] border border-white/5 focus:border-indigo-500 rounded p-4 text-xs font-mono text-slate-200 outline-none resize-none leading-relaxed"
                  ></textarea>
                </div>
              </div>
            </div>
          ) : activeDoc ? (
            /* Document Viewer View */
            <div className="glass-card rounded-xl border border-white/5 overflow-hidden flex flex-col h-[520px]">
              <div className="bg-slate-950 px-5 py-3.5 border-b border-white/5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-200 font-sans">{activeDoc.title}</h3>
                  <div className="flex items-center gap-2 text-[10px] text-slate-500 mt-1 font-mono">
                    <span>Categoría: <strong className="text-slate-400 uppercase">{activeDoc.category}</strong></span>
                    <span>•</span>
                    <span>Modificado: {new Date(activeDoc.updatedAt).toLocaleTimeString()}</span>
                  </div>
                </div>

                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={downloadTxt}
                    className="bg-slate-900 hover:bg-slate-850 border border-white/5 text-[10px] text-slate-300 font-bold px-3 py-1.5 rounded transition-all flex items-center gap-1"
                  >
                    <Download className="w-3.5 h-3.5" /> Descargar .md
                  </button>
                  <button
                    onClick={handleStartEdit}
                    className="bg-indigo-600 hover:bg-indigo-500 text-slate-100 text-[10px] font-bold px-3 py-1.5 rounded transition-all"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => handleDelete(activeDoc.id)}
                    className="bg-rose-950/20 hover:bg-rose-900/30 border border-rose-900/30 text-[10px] text-rose-400 font-bold px-2 py-1.5 rounded transition-all"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Styled Document Body rendering */}
              <div className="p-6 flex-1 overflow-y-auto text-xs text-slate-300 leading-relaxed font-sans space-y-4 select-text max-w-none prose prose-invert">
                {/* Parse basic header codes natively for clean rendering */}
                {activeDoc.content.split('\n').map((line, idx) => {
                  if (line.startsWith('# ')) {
                    return <h1 key={idx} className="text-lg font-bold text-slate-100 border-b border-white/5 pb-2 pt-2">{line.substring(2)}</h1>;
                  } else if (line.startsWith('## ')) {
                    return <h2 key={idx} className="text-sm font-bold text-slate-200 pt-3">{line.substring(3)}</h2>;
                  } else if (line.startsWith('* ') || line.startsWith('- ')) {
                    return <li key={idx} className="list-disc pl-4 ml-1">{line.substring(2)}</li>;
                  } else if (line.startsWith('1. ') || line.startsWith('2. ') || line.startsWith('3. ')) {
                    return <li key={idx} className="list-decimal pl-4 ml-1">{line.substring(3)}</li>;
                  } else if (line.startsWith('```')) {
                    if (line === '```' || line.startsWith('```powershell') || line.startsWith('```bash')) {
                      return null; // Skip wrapper line
                    }
                  } else if (line.trim() === '') {
                    return <div key={idx} className="h-2"></div>;
                  }
                  
                  // Code block content approximation
                  if (activeDoc.content.split('\n')[idx-1]?.startsWith('```') || 
                      (idx > 1 && activeDoc.content.split('\n')[idx-2]?.startsWith('```') && !activeDoc.content.split('\n')[idx-1]?.startsWith('```'))) {
                    return (
                      <pre key={idx} className="bg-slate-950 p-3 rounded border border-white/5 font-mono text-[10px] text-indigo-400 block whitespace-pre overflow-x-auto leading-relaxed my-2">
                        {line}
                      </pre>
                    );
                  }

                  return <p key={idx}>{line}</p>;
                })}
              </div>
            </div>
          ) : (
            <div className="glass-card rounded-xl border border-white/5 p-16 text-center flex flex-col items-center justify-center h-full min-h-[300px]">
              <div className="w-12 h-12 rounded-full bg-slate-900 border border-white/5 flex items-center justify-center text-slate-500 mb-4 animate-pulse">
                <FileText className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-300">Ningún Documento Activo</h3>
              <p className="text-xs text-slate-500 mt-2 max-w-sm">
                Crea un documento en blanco o selecciona una de nuestras plantillas rápidas de la columna izquierda para comenzar.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
