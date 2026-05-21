import React, { useState } from 'react';
import { CheckSquare, Plus, Trash2, Calendar, AlertTriangle, ArrowRight, X } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function KanbanBoard({ tasks, onCreateTask, onUpdateTask, onDeleteTask }) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [filterCategory, setFilterCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Drag and Drop implementation
  const handleDragStart = (e, taskId) => {
    e.dataTransfer.setData('text/plain', taskId);
    e.currentTarget.style.opacity = '0.4';
  };

  const handleDragEnd = (e) => {
    e.currentTarget.style.opacity = '1';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.currentTarget.classList.add('bg-indigo-950/20', 'border-indigo-500/20');
  };

  const handleDragLeave = (e) => {
    e.currentTarget.classList.remove('bg-indigo-950/20', 'border-indigo-500/20');
  };

  const handleDrop = (e, targetStatus) => {
    e.preventDefault();
    e.currentTarget.classList.remove('bg-indigo-950/20', 'border-indigo-500/20');
    const taskId = e.dataTransfer.getData('text/plain');
    
    if (taskId) {
      const task = tasks.find(t => t.id === taskId);
      if (task && task.status !== targetStatus) {
        onUpdateTask(taskId, { status: targetStatus });
        if (targetStatus === 'done') {
          confetti({
            particleCount: 40,
            angle: 60,
            spread: 55,
            origin: { x: 0 },
            colors: ['#6366f1', '#ec4899']
          });
          confetti({
            particleCount: 40,
            angle: 120,
            spread: 55,
            origin: { x: 1 },
            colors: ['#6366f1', '#ec4899']
          });
        }
      }
    }
  };

  // Add Task submit handler
  const handleAddTask = (e) => {
    e.preventDefault();
    const data = new FormData(e.target);
    const title = data.get('title');
    const description = data.get('description');
    const priority = data.get('priority');
    const category = data.get('category');
    const dueDate = data.get('dueDate');

    if (!title.trim()) return;

    onCreateTask({
      title,
      description,
      priority,
      category,
      dueDate,
      status: 'todo'
    });

    setShowAddModal(false);
  };

  // Categories list
  const categories = ['all', ...new Set(tasks.map(t => t.category))];

  // Filtering logic
  const filteredTasks = tasks.filter(task => {
    const matchesCategory = filterCategory === 'all' || task.category === filterCategory;
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          task.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const columns = [
    { id: 'todo', name: 'Pendientes', color: 'border-t-indigo-500 text-indigo-400 bg-indigo-500/5' },
    { id: 'in-progress', name: 'En Progreso', color: 'border-t-pink-500 text-pink-400 bg-pink-500/5' },
    { id: 'done', name: 'Completadas', color: 'border-t-emerald-500 text-emerald-400 bg-emerald-500/5' }
  ];

  return (
    <div className="space-y-6">
      {/* Title / Toolbar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-nexus-card/45 border border-white/5 p-5 rounded-xl gap-4 glass-card">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <CheckSquare className="w-5 h-5 text-indigo-400" />
            Tablero de Planificación Kanban
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">Organiza tus objetivos de negocio mediante tarjetas interactivas de arrastrar y soltar.</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-indigo-600 hover:bg-indigo-500 text-slate-100 font-bold px-4 py-2 rounded text-xs transition-all flex items-center gap-1.5 shrink-0 self-stretch md:self-auto justify-center"
        >
          <Plus className="w-4 h-4" /> Crear Tarea
        </button>
      </div>

      {/* Filters bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Buscar tareas..."
          className="flex-1 bg-nexus-card border border-white/5 focus:border-indigo-500 rounded px-3 py-2 text-xs text-slate-200 outline-none transition-all"
        />

        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="bg-nexus-card border border-white/5 focus:border-indigo-500 rounded px-3 py-2 text-xs text-slate-300 outline-none transition-all"
        >
          {categories.map((cat, i) => (
            <option key={i} value={cat}>
              {cat === 'all' ? 'Todas las Categorías' : cat}
            </option>
          ))}
        </select>
      </div>

      {/* Kanban Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {columns.map((col) => {
          const colTasks = filteredTasks.filter(t => t.status === col.id);
          
          return (
            <div
              key={col.id}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, col.id)}
              className={`border-t-2 rounded-xl p-4 flex flex-col h-[500px] overflow-hidden border border-white/5 transition-all ${col.color}`}
            >
              <div className="flex justify-between items-center mb-4 pb-2 border-b border-white/5">
                <span className="text-xs font-bold uppercase tracking-wider">{col.name}</span>
                <span className="text-[10px] bg-slate-900 border border-white/5 text-slate-400 px-2 py-0.5 rounded-full font-bold">
                  {colTasks.length}
                </span>
              </div>

              {/* Column tasks scroll area */}
              <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                {colTasks.map((task) => (
                  <div
                    key={task.id}
                    draggable={true}
                    onDragStart={(e) => handleDragStart(e, task.id)}
                    onDragEnd={handleDragEnd}
                    className="glass-card bg-[#12121e] border border-white/5 rounded-xl p-4 hover:border-indigo-500/30 cursor-grab active:cursor-grabbing transition-all select-none relative group"
                  >
                    <div className="flex justify-between items-start gap-2">
                      <h4 className="text-xs font-bold text-slate-200 line-clamp-2 leading-relaxed">{task.title}</h4>
                      <button
                        onClick={() => onDeleteTask(task.id)}
                        className="opacity-0 group-hover:opacity-100 p-1 text-slate-500 hover:text-rose-400 transition-opacity duration-150 shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <p className="text-[10px] text-slate-400 mt-2 line-clamp-3 leading-normal">{task.description}</p>
                    
                    <div className="flex justify-between items-center mt-4 pt-3 border-t border-white/5 text-[9px] font-mono">
                      <span className="bg-slate-900 border border-white/5 text-slate-400 px-1.5 py-0.5 rounded uppercase">
                        {task.category}
                      </span>
                      <div className="flex items-center gap-1 text-slate-500">
                        <Calendar className="w-3 h-3" />
                        <span>{task.dueDate || 'Sin fecha'}</span>
                      </div>
                    </div>

                    {/* Priority Indicator Dot */}
                    <div className={`absolute top-4 right-4 w-1.5 h-1.5 rounded-full ${
                      task.priority === 'high' ? 'bg-rose-500' :
                      task.priority === 'medium' ? 'bg-amber-500' :
                      'bg-slate-500'
                    }`} title={`Prioridad ${task.priority}`}></div>
                  </div>
                ))}

                {colTasks.length === 0 && (
                  <div className="text-center py-12 text-slate-600 text-xs border border-dashed border-white/5 rounded-xl h-full flex flex-col items-center justify-center">
                    Arrastra tarjetas aquí
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Task Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-white/5 rounded-xl w-full max-w-md p-6 relative shadow-2xl glass-card">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 text-slate-500 hover:text-slate-350"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 mb-4">
              <Plus className="w-4 h-4 text-indigo-400" />
              Crear Nueva Tarea
            </h3>

            <form onSubmit={handleAddTask} className="space-y-4">
              <div>
                <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Título de la Tarea</label>
                <input
                  type="text"
                  name="title"
                  required
                  placeholder="e.g. Instalar PM2 en Windows Server"
                  className="w-full bg-[#12121e] border border-white/5 focus:border-indigo-500 rounded px-3 py-2 text-xs text-slate-200 outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Descripción</label>
                <textarea
                  name="description"
                  rows="3"
                  placeholder="Describe los objetivos y tareas secundarias..."
                  className="w-full bg-[#12121e] border border-white/5 focus:border-indigo-500 rounded px-3 py-2 text-xs text-slate-200 outline-none resize-none"
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Prioridad</label>
                  <select
                    name="priority"
                    className="w-full bg-[#12121e] border border-white/5 focus:border-indigo-500 rounded px-2.5 py-1.5 text-xs text-slate-300 outline-none"
                  >
                    <option value="low">Baja</option>
                    <option value="medium">Media</option>
                    <option value="high">Alta</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Categoría</label>
                  <input
                    type="text"
                    name="category"
                    defaultValue="Infraestructura"
                    placeholder="e.g. AWS, Backend"
                    className="w-full bg-[#12121e] border border-white/5 focus:border-indigo-500 rounded px-3 py-1.5 text-xs text-slate-200 outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Fecha de Entrega</label>
                <input
                  type="date"
                  name="dueDate"
                  className="w-full bg-[#12121e] border border-white/5 focus:border-indigo-500 rounded px-3 py-1.5 text-xs text-slate-300 outline-none font-mono"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-white/5">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="bg-slate-950 hover:bg-slate-900 border border-white/5 text-slate-400 hover:text-slate-200 text-xs font-semibold px-4 py-2 rounded transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-500 text-slate-100 text-xs font-semibold px-4 py-2 rounded transition-all"
                >
                  Crear Tarea
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
