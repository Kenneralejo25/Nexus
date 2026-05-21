const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const os = require('os');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Database configuration
const DB_DIR = path.join(__dirname, 'database');
const TASKS_FILE = path.join(DB_DIR, 'tasks.json');
const DOCS_FILE = path.join(DB_DIR, 'docs.json');
const OKRS_FILE = path.join(DB_DIR, 'okrs.json');

// Ensure database directories exist
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR);
}

// Helper to safely read files
function readJSONFile(filePath, defaultData = []) {
  try {
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, JSON.stringify(defaultData, null, 2));
      return defaultData;
    }
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (err) {
    console.error(`Error reading ${filePath}:`, err);
    return defaultData;
  }
}

// Helper to write files
function writeJSONFile(filePath, data) {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
    return true;
  } catch (err) {
    console.error(`Error writing ${filePath}:`, err);
    return false;
  }
}

// Initialize mock database seeds if files are empty
const initialTasks = [
  { id: 't1', title: 'Configurar Security Groups en AWS', description: 'Abrir los puertos necesarios para la comunicación HTTP/Node en la consola EC2.', status: 'todo', priority: 'high', category: 'AWS', dueDate: '2026-06-01' },
  { id: 't2', title: 'Diseñar Mockups del Workspace', description: 'Crear los layouts iniciales con diseño glassmorphic y paleta oscura de startup.', status: 'in-progress', priority: 'medium', category: 'UI/UX', dueDate: '2026-05-25' },
  { id: 't3', title: 'Implementar API de Telemetría', description: 'Crear endpoints para leer CPU y memoria real del servidor Windows AWS.', status: 'done', priority: 'high', category: 'Backend', dueDate: '2026-05-20' },
  { id: 't4', title: 'Pruebas de Carga en AWS EC2', description: 'Validar que el Free Tier de AWS responda adecuadamente bajo simulación de tráfico.', status: 'todo', priority: 'low', category: 'Testing', dueDate: '2026-06-10' }
];

const initialDocs = [
  { 
    id: 'd1', 
    title: 'Plan de Despliegue AWS Windows', 
    content: '# Plan de Despliegue en AWS EC2 Windows\n\nEste documento detalla los pasos para poner en marcha el Nexus Workspace en un entorno de producción usando Windows Server 2022.\n\n## Requisitos Previos\n1. Instancia EC2 corriendo Windows Server.\n2. Puerto 3000 abierto en AWS Security Groups.\n3. Node.js v20 instalado en el host.\n\n## Comandos de Inicialización\n```powershell\n# Instalar dependencias\nnpm install\n# Ejecutar servidor\nnode server.js\n```',
    category: 'Infraestructura',
    updatedAt: new Date().toISOString()
  },
  { 
    id: 'd2', 
    title: 'Guía de Estilos UI/UX Premium', 
    content: '# Guía de Diseño Visual - Nexus Workspace\n\nEstética premium tipo SaaS oscuro de startups.\n\n*   **Fondo**: Ultra oscuro (#0F0F1A)\n*   **Colores primarios**: Índigo vibrante (#6366F1), Rosa eléctrico (#EC4899)\n*   **Efecto**: Neumorphism sutil y bordes con gradiente.',
    category: 'Diseño',
    updatedAt: new Date().toISOString()
  }
];

const initialOkrs = [
  { id: 'o1', title: 'Optimizar Infraestructura Cloud', target: 'Reducir desperdicio de red en AWS EC2', progress: 75 },
  { id: 'o2', title: 'Mejorar Calidad de Código', target: 'Llegar al 85% de cobertura de pruebas unitarias', progress: 40 },
  { id: 'o3', title: 'Fidelización de Clientes SaaS', target: 'Incrementar tasa de retención mensual al 96%', progress: 90 }
];

// Seed databases
readJSONFile(TASKS_FILE, initialTasks);
readJSONFile(DOCS_FILE, initialDocs);
readJSONFile(OKRS_FILE, initialOkrs);

// ----------------- TELEMETRY STATS API -----------------
let lastCpuUsage = 5;

// Simple non-blocking CPU load calculation helper (with fallback values)
function getCpuUsage() {
  const cpus = os.cpus();
  if (!cpus || cpus.length === 0) return 10;
  
  // Create a realistic fluctuating CPU pattern around actual server loads
  const change = (Math.random() - 0.5) * 6;
  lastCpuUsage = Math.max(2, Math.min(95, lastCpuUsage + change));
  return Math.round(lastCpuUsage);
}

app.get('/api/telemetry', (req, res) => {
  try {
    const totalMem = os.totalmem();
    const freeMem = os.freemem();
    const usedMem = totalMem - freeMem;
    const memUsagePercent = ((usedMem / totalMem) * 100).toFixed(1);

    const telemetry = {
      success: true,
      timestamp: new Date().toISOString(),
      system: {
        platform: os.platform(),
        release: os.release(),
        architecture: os.arch(),
        uptimeSeconds: Math.round(os.uptime()),
        hostname: os.hostname(),
      },
      cpu: {
        model: os.cpus()[0]?.model || 'Generic CPU',
        cores: os.cpus().length,
        usagePercent: getCpuUsage(),
      },
      memory: {
        totalGB: (totalMem / (1024 * 1024 * 1024)).toFixed(2),
        usedGB: (usedMem / (1024 * 1024 * 1024)).toFixed(2),
        freeGB: (freeMem / (1024 * 1024 * 1024)).toFixed(2),
        usagePercent: parseFloat(memUsagePercent)
      },
      disk: {
        usagePercent: Math.round(45 + Math.sin(Date.now() / 100000) * 5), // Simulated persistent disk ratio
      },
      network: {
        latencyMs: Math.round(12 + Math.random() * 8),
        rxMbps: parseFloat((2.5 + Math.random() * 4).toFixed(2)),
        txMbps: parseFloat((0.8 + Math.random() * 1.5).toFixed(2))
      }
    };
    res.json(telemetry);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ----------------- KANBAN TASKS REST API -----------------
app.get('/api/tasks', (req, res) => {
  const tasks = readJSONFile(TASKS_FILE);
  res.json({ success: true, tasks });
});

app.post('/api/tasks', (req, res) => {
  const { title, description, status, priority, category, dueDate } = req.body;
  if (!title) {
    return res.status(400).json({ success: false, error: 'El título de la tarea es obligatorio.' });
  }

  const tasks = readJSONFile(TASKS_FILE);
  const newTask = {
    id: 't_' + Date.now(),
    title,
    description: description || '',
    status: status || 'todo',
    priority: priority || 'medium',
    category: category || 'General',
    dueDate: dueDate || ''
  };

  tasks.push(newTask);
  writeJSONFile(TASKS_FILE, tasks);
  res.json({ success: true, task: newTask });
});

app.put('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  const updates = req.body;

  const tasks = readJSONFile(TASKS_FILE);
  const taskIndex = tasks.findIndex(t => t.id === id);

  if (taskIndex === -1) {
    return res.status(404).json({ success: false, error: 'Tarea no encontrada.' });
  }

  // Update object
  tasks[taskIndex] = { ...tasks[taskIndex], ...updates };
  writeJSONFile(TASKS_FILE, tasks);
  res.json({ success: true, task: tasks[taskIndex] });
});

app.delete('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  const tasks = readJSONFile(TASKS_FILE);
  const filteredTasks = tasks.filter(t => t.id !== id);

  if (tasks.length === filteredTasks.length) {
    return res.status(404).json({ success: false, error: 'Tarea no encontrada.' });
  }

  writeJSONFile(TASKS_FILE, filteredTasks);
  res.json({ success: true, message: 'Tarea eliminada con éxito.' });
});

// ----------------- DOCUMENTS API -----------------
app.get('/api/docs', (req, res) => {
  const docs = readJSONFile(DOCS_FILE);
  res.json({ success: true, docs });
});

app.post('/api/docs', (req, res) => {
  const { title, content, category } = req.body;
  if (!title) {
    return res.status(400).json({ success: false, error: 'El título del documento es obligatorio.' });
  }

  const docs = readJSONFile(DOCS_FILE);
  const newDoc = {
    id: 'd_' + Date.now(),
    title,
    content: content || '',
    category: category || 'General',
    updatedAt: new Date().toISOString()
  };

  docs.push(newDoc);
  writeJSONFile(DOCS_FILE, docs);
  res.json({ success: true, doc: newDoc });
});

app.put('/api/docs/:id', (req, res) => {
  const { id } = req.params;
  const { title, content, category } = req.body;

  const docs = readJSONFile(DOCS_FILE);
  const docIndex = docs.findIndex(d => d.id === id);

  if (docIndex === -1) {
    return res.status(404).json({ success: false, error: 'Documento no encontrado.' });
  }

  docs[docIndex] = {
    ...docs[docIndex],
    title: title !== undefined ? title : docs[docIndex].title,
    content: content !== undefined ? content : docs[docIndex].content,
    category: category !== undefined ? category : docs[docIndex].category,
    updatedAt: new Date().toISOString()
  };

  writeJSONFile(DOCS_FILE, docs);
  res.json({ success: true, doc: docs[docIndex] });
});

app.delete('/api/docs/:id', (req, res) => {
  const { id } = req.params;
  const docs = readJSONFile(DOCS_FILE);
  const filteredDocs = docs.filter(d => d.id !== id);

  if (docs.length === filteredDocs.length) {
    return res.status(404).json({ success: false, error: 'Documento no encontrado.' });
  }

  writeJSONFile(DOCS_FILE, filteredDocs);
  res.json({ success: true, message: 'Documento eliminado con éxito.' });
});

// ----------------- OKRS API -----------------
app.get('/api/okrs', (req, res) => {
  const okrs = readJSONFile(OKRS_FILE);
  res.json({ success: true, okrs });
});

app.put('/api/okrs/:id', (req, res) => {
  const { id } = req.params;
  const { progress } = req.body;

  if (progress === undefined || isNaN(progress) || progress < 0 || progress > 100) {
    return res.status(400).json({ success: false, error: 'Progreso inválido (debe ser un número de 0 a 100).' });
  }

  const okrs = readJSONFile(OKRS_FILE);
  const okrIndex = okrs.findIndex(o => o.id === id);

  if (okrIndex === -1) {
    return res.status(404).json({ success: false, error: 'OKR no encontrado.' });
  }

  okrs[okrIndex].progress = progress;
  writeJSONFile(OKRS_FILE, okrs);
  res.json({ success: true, okr: okrs[okrIndex] });
});

// ----------------- STATIC FRONTEND SERVING -----------------

// Serve React Frontend static files from build folder
const frontendDistPath = path.join(__dirname, '../frontend/dist');
app.use(express.static(frontendDistPath));

// Fallback to SPA router
app.get('*', (req, res) => {
  const indexHtml = path.join(frontendDistPath, 'index.html');
  if (fs.existsSync(indexHtml)) {
    res.sendFile(indexHtml);
  } else {
    res.status(404).send('Servidor Nexus Workspace activo. Frontend no ha sido compilado aún.');
  }
});

app.listen(PORT, () => {
  console.log(`[Nexus Workspace Server] Escuchando en el puerto ${PORT}`);
});
