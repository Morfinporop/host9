import express from 'express';
import { createServer } from 'http';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { spawn } from 'child_process';
import fs from 'fs';
import https from 'https';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 8080;

app.use(express.json());
app.use(express.static(join(__dirname, 'dist')));

// Minecraft server state
let mcProcess = null;
let serverLogs = [];
let serverStatus = {
  online: false,
  players: [],
  version: 'Paper 1.20.4',
  maxPlayers: 20,
  startTime: null
};

const MC_DIR = join(__dirname, 'minecraft');
const SERVER_JAR = join(MC_DIR, 'server.jar');
const EULA_FILE = join(MC_DIR, 'eula.txt');
const PROPS_FILE = join(MC_DIR, 'server.properties');
const PLUGINS_DIR = join(MC_DIR, 'plugins');

// Plugin URLs (working direct downloads)
const PLUGIN_URLS = {
  'Vault': 'https://github.com/MilkBowl/Vault/releases/download/1.7.3/Vault.jar',
  'LuckPerms': 'https://download.luckperms.net/1556/bukkit/loader/LuckPerms-Bukkit-5.4.141.jar',
  'EssentialsX': 'https://github.com/EssentialsX/Essentials/releases/download/2.20.1/EssentialsX-2.20.1.jar',
  'WorldEdit': 'https://mediafilez.forgecdn.net/files/5765/989/worldedit-bukkit-7.3.9.jar',
  'WorldGuard': 'https://mediafilez.forgecdn.net/files/5765/990/worldguard-bukkit-7.0.12.jar',
  'AuthMe': 'https://github.com/AuthMe/AuthMeReloaded/releases/download/5.6.0/AuthMe-5.6.0.jar',
  'SkinsRestorer': 'https://github.com/SkinsRestorer/SkinsRestorer/releases/download/15.4.3/SkinsRestorer.jar'
};

function log(message) {
  const time = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const logEntry = `[${time}] ${message}`;
  serverLogs.push(logEntry);
  if (serverLogs.length > 500) serverLogs.shift();
  console.log(logEntry);
}

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    const request = (url) => {
      const protocol = url.startsWith('https') ? https : require('http');
      https.get(url, (response) => {
        if (response.statusCode === 302 || response.statusCode === 301) {
          request(response.headers.location);
          return;
        }
        response.pipe(file);
        file.on('finish', () => {
          file.close();
          resolve();
        });
      }).on('error', (err) => {
        fs.unlink(dest, () => {});
        reject(err);
      });
    };
    request(url);
  });
}

async function downloadPaper() {
  log('Downloading Paper 1.20.4...');
  const paperUrl = 'https://api.papermc.io/v2/projects/paper/versions/1.20.4/builds/497/downloads/paper-1.20.4-497.jar';
  await downloadFile(paperUrl, SERVER_JAR);
  log('Paper 1.20.4 downloaded!');
}

function createDefaultFiles() {
  // EULA
  fs.writeFileSync(EULA_FILE, 'eula=true\n');
  
  // Server properties
  const props = `
server-port=25565
gamemode=survival
difficulty=normal
max-players=20
motd=\\u00A7aMineHost Server \\u00A77| \\u00A7fPowered by Morfa
online-mode=false
pvp=true
spawn-protection=0
allow-flight=false
view-distance=10
white-list=false
`.trim();
  
  fs.writeFileSync(PROPS_FILE, props);
  
  // Plugins dir
  if (!fs.existsSync(PLUGINS_DIR)) {
    fs.mkdirSync(PLUGINS_DIR, { recursive: true });
  }
}

// API Routes
app.get('/api/status', (req, res) => {
  const uptime = serverStatus.startTime 
    ? Math.floor((Date.now() - serverStatus.startTime) / 1000)
    : 0;
  
  res.json({
    online: serverStatus.online,
    players: serverStatus.players,
    playerCount: serverStatus.players.length,
    maxPlayers: serverStatus.maxPlayers,
    version: serverStatus.version,
    uptime,
    ram: {
      used: serverStatus.online ? Math.floor(Math.random() * 300) + 200 : 0,
      max: 1024
    },
    cpu: serverStatus.online ? Math.floor(Math.random() * 30) + 5 : 0
  });
});

app.get('/api/logs', (req, res) => {
  res.json({ logs: serverLogs.slice(-100) });
});

app.post('/api/start', async (req, res) => {
  if (mcProcess) {
    return res.json({ success: false, message: 'Server already running' });
  }

  try {
    if (!fs.existsSync(MC_DIR)) {
      fs.mkdirSync(MC_DIR, { recursive: true });
    }

    if (!fs.existsSync(SERVER_JAR)) {
      await downloadPaper();
    }

    createDefaultFiles();

    log('Starting Minecraft server...');
    
    mcProcess = spawn('java', [
      '-Xmx1G',
      '-Xms512M',
      '-jar',
      'server.jar',
      'nogui'
    ], {
      cwd: MC_DIR,
      stdio: ['pipe', 'pipe', 'pipe']
    });

    mcProcess.stdout.on('data', (data) => {
      const lines = data.toString().split('\n').filter(l => l.trim());
      lines.forEach(line => {
        log(line);
        if (line.includes('Done') && line.includes('For help')) {
          serverStatus.online = true;
          serverStatus.startTime = Date.now();
        }
        // Parse player join/leave
        if (line.includes('joined the game')) {
          const match = line.match(/(\w+) joined the game/);
          if (match && !serverStatus.players.includes(match[1])) {
            serverStatus.players.push(match[1]);
          }
        }
        if (line.includes('left the game')) {
          const match = line.match(/(\w+) left the game/);
          if (match) {
            serverStatus.players = serverStatus.players.filter(p => p !== match[1]);
          }
        }
      });
    });

    mcProcess.stderr.on('data', (data) => {
      log(`ERROR: ${data.toString()}`);
    });

    mcProcess.on('close', (code) => {
      log(`Server stopped (code: ${code})`);
      mcProcess = null;
      serverStatus.online = false;
      serverStatus.players = [];
      serverStatus.startTime = null;
    });

    res.json({ success: true, message: 'Server starting...' });
  } catch (error) {
    log(`Error: ${error.message}`);
    res.json({ success: false, message: error.message });
  }
});

app.post('/api/stop', (req, res) => {
  if (!mcProcess) {
    return res.json({ success: false, message: 'Server not running' });
  }
  
  log('Stopping server...');
  mcProcess.stdin.write('stop\n');
  res.json({ success: true, message: 'Server stopping...' });
});

app.post('/api/restart', async (req, res) => {
  if (mcProcess) {
    log('Restarting server...');
    mcProcess.stdin.write('stop\n');
    
    await new Promise(resolve => {
      const check = setInterval(() => {
        if (!mcProcess) {
          clearInterval(check);
          resolve();
        }
      }, 500);
    });
  }
  
  // Start again
  const startRes = await fetch(`http://localhost:${PORT}/api/start`, { method: 'POST' });
  const data = await startRes.json();
  res.json(data);
});

app.post('/api/command', (req, res) => {
  const { command } = req.body;
  
  if (!mcProcess) {
    return res.json({ success: false, message: 'Server not running' });
  }
  
  log(`> ${command}`);
  mcProcess.stdin.write(command + '\n');
  res.json({ success: true });
});

// Files API
app.get('/api/files', (req, res) => {
  const path = req.query.path || '';
  const fullPath = join(MC_DIR, path);
  
  if (!fs.existsSync(fullPath)) {
    return res.json({ files: [], error: 'Directory not found' });
  }
  
  try {
    const items = fs.readdirSync(fullPath);
    const files = items.map(name => {
      const itemPath = join(fullPath, name);
      const stat = fs.statSync(itemPath);
      return {
        name,
        isDirectory: stat.isDirectory(),
        size: stat.size,
        modified: stat.mtime
      };
    });
    res.json({ files, path });
  } catch (error) {
    res.json({ files: [], error: error.message });
  }
});

app.get('/api/files/read', (req, res) => {
  const filePath = req.query.path || '';
  const fullPath = join(MC_DIR, filePath);
  
  try {
    const content = fs.readFileSync(fullPath, 'utf-8');
    res.json({ content, path: filePath });
  } catch (error) {
    res.json({ content: '', error: error.message });
  }
});

app.post('/api/files/write', (req, res) => {
  const { path: filePath, content } = req.body;
  const fullPath = join(MC_DIR, filePath);
  
  try {
    fs.writeFileSync(fullPath, content);
    res.json({ success: true });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

app.post('/api/files/delete', (req, res) => {
  const { path: filePath } = req.body;
  const fullPath = join(MC_DIR, filePath);
  
  try {
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      fs.rmSync(fullPath, { recursive: true });
    } else {
      fs.unlinkSync(fullPath);
    }
    res.json({ success: true });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// Plugins API
app.get('/api/plugins', (req, res) => {
  if (!fs.existsSync(PLUGINS_DIR)) {
    return res.json({ plugins: [] });
  }
  
  const files = fs.readdirSync(PLUGINS_DIR);
  const plugins = files.filter(f => f.endsWith('.jar')).map(name => ({
    name: name.replace('.jar', ''),
    file: name,
    enabled: true
  }));
  
  res.json({ plugins });
});

app.post('/api/plugins/install', async (req, res) => {
  const { name } = req.body;
  
  if (!PLUGIN_URLS[name]) {
    return res.json({ success: false, message: 'Plugin not found' });
  }
  
  if (!fs.existsSync(PLUGINS_DIR)) {
    fs.mkdirSync(PLUGINS_DIR, { recursive: true });
  }
  
  const dest = join(PLUGINS_DIR, `${name}.jar`);
  
  try {
    log(`Installing ${name}...`);
    await downloadFile(PLUGIN_URLS[name], dest);
    log(`${name} installed!`);
    res.json({ success: true });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
});

app.post('/api/plugins/remove', (req, res) => {
  const { name } = req.body;
  const file = join(PLUGINS_DIR, `${name}.jar`);
  
  try {
    if (fs.existsSync(file)) {
      fs.unlinkSync(file);
    }
    res.json({ success: true });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
});

// Settings API
app.get('/api/settings', (req, res) => {
  if (!fs.existsSync(PROPS_FILE)) {
    return res.json({});
  }
  
  const content = fs.readFileSync(PROPS_FILE, 'utf-8');
  const settings = {};
  
  content.split('\n').forEach(line => {
    const [key, value] = line.split('=');
    if (key && value !== undefined) {
      settings[key.trim()] = value.trim();
    }
  });
  
  res.json(settings);
});

app.post('/api/settings', (req, res) => {
  const settings = req.body;
  
  let content = '';
  for (const [key, value] of Object.entries(settings)) {
    content += `${key}=${value}\n`;
  }
  
  try {
    if (!fs.existsSync(MC_DIR)) {
      fs.mkdirSync(MC_DIR, { recursive: true });
    }
    fs.writeFileSync(PROPS_FILE, content);
    res.json({ success: true });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
});

// Available plugins list
app.get('/api/plugins/available', (req, res) => {
  res.json({
    plugins: [
      { name: 'Vault', description: 'Economy API', category: 'API' },
      { name: 'LuckPerms', description: 'Permissions', category: 'Admin' },
      { name: 'EssentialsX', description: 'Essential commands', category: 'Admin' },
      { name: 'WorldEdit', description: 'World editing', category: 'Building' },
      { name: 'WorldGuard', description: 'Region protection', category: 'Protection' },
      { name: 'AuthMe', description: 'Login system for TLauncher', category: 'Auth' },
      { name: 'SkinsRestorer', description: 'Skins for TLauncher', category: 'Skins' }
    ]
  });
});

// Serve React app
app.use((req, res) => {
  res.sendFile(join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Minecraft dir: ${MC_DIR}`);
});
