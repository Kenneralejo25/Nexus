# Nexus Workspace — SaaS Productivity & Telemetry Dashboard

Nexus Workspace es un entorno inteligente de colaboración, productividad y monitoreo de infraestructura diseñado para equipos modernos de TI y desarrollo. Integra tableros Kanban interactivos con funcionalidad drag-and-drop nativa (HTML5), un gestor documental con plantillas corporativas, control de objetivos estratégicos (OKRs) y paneles gráficos de telemetría de red y consumo de hardware de tu servidor AWS EC2 en tiempo real.

---

## 🚀 Arquitectura y Tecnologías
*   **Frontend**: React (Vite) + Tailwind CSS + Lucide Icons + Canvas Confetti. SPA con transiciones aceleradas por hardware, paleta de colores premium tipo startup oscura (Midnight Purple) y adaptabilidad responsiva universal.
*   **Backend**: Node.js + Express.js API + Native Telemetry Collector. Lee dinámicamente las especificaciones del sistema y el estado de la memoria/CPU del servidor Windows usando módulos nativos de Node (`os`).
*   **Persistencia de datos**: Motores JSON estructurados integrados (`database/*.json`) que evitan la necesidad de configurar servicios de base de datos relacionales o externos, ideal para el Free Tier de AWS.
*   **Servicio de Estáticos**: Express.js sirve la distribución optimizada del frontend (`frontend/dist`), unificando todo en un único puerto y proceso en producción.

---

## 📂 Estructura de Carpetas
```
nexus-workspace/
├── backend/
│   ├── database/          # Base de datos local (JSON)
│   │   ├── tasks.json     # Kanban Tasks DB
│   │   ├── docs.json      # Document Library DB
│   │   └── okrs.json      # OKR Objectives DB
│   ├── server.js          # Servidor Express, API REST & Hardware Stats Reader
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/    # Subpaneles: Dashboard, KanbanBoard, DocManager, etc.
│   │   ├── App.jsx        # Dashboard Layout & API Connectors
│   │   ├── index.css      # Estilos premium y animaciones
│   │   └── main.jsx       # Punto de entrada React
│   ├── index.html
│   ├── tailwind.config.js
│   └── vite.config.js
├── install-windows.bat    # Instalador automático para Windows / Windows Server
└── run-windows.bat        # Arrancador del servicio
```

---

## 🛠️ Instalación y Ejecución Local

1.  **Instalar dependencias del Servidor**:
    ```cmd
    cd backend
    npm install
    ```
2.  **Instalar dependencias y compilar el Frontend**:
    ```cmd
    cd ../frontend
    npm install
    npm run build
    ```
3.  **Iniciar el Servidor**:
    ```cmd
    cd ../backend
    npm start
    ```
4.  Abre tu navegador en `http://localhost:3000`.

---

## ☁️ Despliegue en AWS EC2 (Windows Server 2022 / 2019)

Para desplegar esta herramienta en una máquina virtual **AWS EC2 Windows Free Tier**, sigue este procedimiento:

### Paso 1: Conectarte por Escritorio Remoto (RDP)
1.  Obtén la contraseña de tu instancia descifrando el par de claves en la consola de AWS.
2.  Abre el cliente de **Conexión a Escritorio Remoto (mstsc)** en Windows.
3.  Ingresa la IP pública de la instancia y las credenciales (`Administrator` / `<Tu_Contraseña_Descifrada>`).

### Paso 2: Copiar el Proyecto
Copia la carpeta entera `nexus-workspace` a la instancia de Windows Server (puedes usar Ctrl+C en tu PC local y Ctrl+V directamente dentro de la sesión de Escritorio Remoto).

### Paso 3: Instalar Node.js en Windows Server
Abre una terminal de **PowerShell** en tu servidor virtual y ejecuta el comando winget para instalar Node de forma directa:
```powershell
winget install OpenJS.NodeJS
```
*Nota: Si es la primera vez que usas winget en el servidor, acepta los términos de uso. Una vez finalizada la instalación, cierra y vuelve a abrir PowerShell para que registre las variables del sistema.*

### Paso 4: Ejecutar el Script de Instalación
Haz doble clic en `install-windows.bat` o ejecútalo en CMD. Este compilará React y preparará el servidor:
```cmd
install-windows.bat
```

### Paso 5: Abrir Puertos en el Firewall Local de Windows
Por defecto, la aplicación escucha en el puerto `3000`. Debemos autorizar este puerto en el firewall de Windows Server. Cópia y pega esta línea en **PowerShell (como Administrador)**:
```powershell
New-NetFirewallRule -DisplayName "NexusWorkspacePort3000" -Direction Inbound -Action Allow -Protocol TCP -LocalPort 3000
```

### Paso 6: Abrir Puertos en AWS EC2 (Security Groups)
1.  Ingresa a la consola web de **AWS EC2 Console**.
2.  Ve a tu instancia, sección **Security** -> Clic en tu **Security Group** activo.
3.  Haz clic en **Edit inbound rules** (Editar reglas de entrada).
4.  Añade la siguiente regla:
    *   **Type**: Custom TCP (TCP personalizado)
    *   **Port Range**: `3000`
    *   **Source**: `Anywhere-IPv4` (`0.0.0.0/0`)
5.  Guarda los cambios.

### Paso 7: Ejecutar de Fondo (Mantener corriendo 24/7)
Para producción, puedes correr el servidor en segundo plano como un servicio del sistema o usando PM2 para Windows:

#### Opción A: Usando PM2 en Windows
En CMD/PowerShell ejecuta:
```cmd
# Instalar PM2 globalmente
npm install -g pm2

# Iniciar la aplicación
pm2 start backend/server.js --name nexus-workspace

# Guardar estado para que persista
pm2 save
```

#### Opción B: Ejecutar en segundo plano con PowerShell
Si no deseas instalar PM2, puedes lanzar el servidor en una sesión en segundo plano desde PowerShell:
```powershell
Start-Process node -ArgumentList "backend/server.js" -WindowStyle Hidden
```

Accede al Workspace desde cualquier dispositivo entrando a: `http://<IP_PUBLICA_DE_TU_EC2>:3000`.
