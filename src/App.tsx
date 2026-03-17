import { useState, useEffect, useRef } from 'react';

// API URL
const API = '';

// Иконки
const Icons = {
  home: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>,
  console: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>,
  files: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>,
  plugins: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 4a2 2 0 114 0v1a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1a2 2 0 100 4h1a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-1a2 2 0 10-4 0v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-3a1 1 0 00-1-1H4a2 2 0 110-4h1a1 1 0 001-1V7a1 1 0 011-1h3a1 1 0 001-1V4z" /></svg>,
  settings: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>,
  play: <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>,
  stop: <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="1"/></svg>,
  refresh: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>,
  copy: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>,
  send: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>,
  folder: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>,
  file: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>,
  download: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>,
  check: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>,
};

export default function App() {
  const [tab, setTab] = useState('home');
  const [status, setStatus] = useState<any>({ online: false, players: [], maxPlayers: 20, version: 'Paper 1.20.4' });
  const [logs, setLogs] = useState<string[]>(['[Сервер] Ожидание запуска...']);
  const [command, setCommand] = useState('');
  const [files, setFiles] = useState<any[]>([]);
  const [currentPath, setCurrentPath] = useState('/');
  const [copied, setCopied] = useState(false);
  const [settings, setSettings] = useState({
    motd: 'Minecraft Server',
    maxPlayers: 20,
    difficulty: 'normal',
    gamemode: 'survival',
    pvp: true,
    onlineMode: false,
    whitelist: false,
  });
  const [plugins, setPlugins] = useState<any[]>([
    { name: 'EssentialsX', desc: 'Базовые команды', installed: false },
    { name: 'Vault', desc: 'Экономика API', installed: false },
    { name: 'LuckPerms', desc: 'Права и группы', installed: false },
    { name: 'AuthMe', desc: 'Авторизация для TLauncher', installed: false },
    { name: 'SkinsRestorer', desc: 'Скины для TLauncher', installed: false },
    { name: 'WorldEdit', desc: 'Редактор мира', installed: false },
  ]);
  
  const logsRef = useRef<HTMLDivElement>(null);
  const IP = 'metro.proxy.rlwy.net:22521';

  // Загрузка данных
  useEffect(() => {
    fetchStatus();
    fetchLogs();
    const interval = setInterval(() => {
      fetchStatus();
      fetchLogs();
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (tab === 'files') fetchFiles(currentPath);
  }, [tab, currentPath]);

  useEffect(() => {
    if (logsRef.current) {
      logsRef.current.scrollTop = logsRef.current.scrollHeight;
    }
  }, [logs]);

  const fetchStatus = async () => {
    try {
      const res = await fetch(`${API}/api/status`);
      const data = await res.json();
      setStatus(data);
    } catch (e) {}
  };

  const fetchLogs = async () => {
    try {
      const res = await fetch(`${API}/api/logs`);
      const data = await res.json();
      if (data.logs?.length) setLogs(data.logs);
    } catch (e) {}
  };

  const fetchFiles = async (path: string) => {
    try {
      const res = await fetch(`${API}/api/files?path=${encodeURIComponent(path)}`);
      const data = await res.json();
      setFiles(data.files || []);
    } catch (e) {}
  };

  const serverAction = async (action: string) => {
    try {
      await fetch(`${API}/api/${action}`, { method: 'POST' });
      setTimeout(fetchStatus, 1000);
    } catch (e) {}
  };

  const sendCommand = async () => {
    if (!command.trim()) return;
    try {
      await fetch(`${API}/api/command`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command: command.trim() }),
      });
      setCommand('');
      setTimeout(fetchLogs, 500);
    } catch (e) {}
  };

  const installPlugin = async (index: number) => {
    const plugin = plugins[index];
    try {
      await fetch(`${API}/api/plugins/install`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: plugin.name }),
      });
      const newPlugins = [...plugins];
      newPlugins[index].installed = true;
      setPlugins(newPlugins);
    } catch (e) {}
  };

  const saveSettings = async () => {
    try {
      await fetch(`${API}/api/settings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
    } catch (e) {}
  };

  const copyIP = () => {
    navigator.clipboard.writeText(IP);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const tabs = [
    { id: 'home', label: 'Главная', icon: Icons.home },
    { id: 'console', label: 'Консоль', icon: Icons.console },
    { id: 'files', label: 'Файлы', icon: Icons.files },
    { id: 'plugins', label: 'Плагины', icon: Icons.plugins },
    { id: 'settings', label: 'Настройки', icon: Icons.settings },
  ];

  return (
    <div className="w-full min-h-screen p-4 md:p-6">
      {/* Главный контейнер */}
      <div className="max-w-6xl mx-auto h-full flex flex-col gap-4">
        
        {/* Шапка */}
        <header className="glass p-4 flex flex-wrap items-center justify-between gap-4 fade-in">
          <div className="flex items-center gap-3">
            <img src="https://img.icons8.com/color/48/minecraft-grass-cube.png" alt="Logo" className="w-10 h-10" />
            <div>
              <h1 className="text-xl font-bold text-gray-800">MineHost</h1>
              <p className="text-xs text-gray-500">Powered by Morfa</p>
            </div>
          </div>
          
          {/* Навигация */}
          <nav className="flex gap-1 flex-wrap">
            {tabs.map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`tab ${tab === t.id ? 'active' : ''}`}
              >
                {t.icon}
                <span className="hidden sm:inline">{t.label}</span>
              </button>
            ))}
          </nav>
          
          {/* IP */}
          <button 
            onClick={copyIP}
            className="btn btn-glass text-sm"
          >
            {copied ? Icons.check : Icons.copy}
            <span className="font-mono">{IP}</span>
          </button>
        </header>

        {/* Контент */}
        <main className="flex-1 fade-in" style={{ animationDelay: '0.1s' }}>
          
          {/* Главная */}
          {tab === 'home' && (
            <div className="glass p-6 h-full">
              <div className="grid md:grid-cols-2 gap-6">
                
                {/* Статус сервера */}
                <div className="glass-inner p-5 card-hover">
                  <div className="flex items-center gap-4 mb-4">
                    <div className={`status-dot ${status.online ? 'status-online' : 'status-offline'}`} />
                    <div>
                      <h2 className="text-lg font-semibold text-gray-800">
                        {status.online ? 'Сервер работает' : 'Сервер остановлен'}
                      </h2>
                      <p className="text-sm text-gray-500">{status.version || 'Paper 1.20.4'}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Игроки</span>
                      <span className="font-medium text-gray-800">{status.players?.length || 0} / {status.maxPlayers || 20}</span>
                    </div>
                    <div className="progress">
                      <div className="progress-bar" style={{ width: `${((status.players?.length || 0) / (status.maxPlayers || 20)) * 100}%` }} />
                    </div>
                    
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">RAM</span>
                      <span className="font-medium text-gray-800">{status.memory?.used || 0} / {status.memory?.total || 1024} MB</span>
                    </div>
                    <div className="progress">
                      <div className="progress-bar" style={{ width: `${((status.memory?.used || 0) / (status.memory?.total || 1024)) * 100}%` }} />
                    </div>
                  </div>
                </div>

                {/* Подключение */}
                <div className="glass-inner p-5 card-hover">
                  <h2 className="text-lg font-semibold text-gray-800 mb-4">🎮 Подключение</h2>
                  <p className="text-sm text-gray-600 mb-3">Добавь этот адрес в TLauncher:</p>
                  
                  <div className="flex items-center gap-2 mb-4">
                    <code className="flex-1 px-4 py-3 bg-white/50 rounded-xl font-mono text-gray-800 text-center">
                      {IP}
                    </code>
                    <button onClick={copyIP} className="btn btn-green">
                      {copied ? Icons.check : Icons.copy}
                    </button>
                  </div>
                  
                  <div className="text-xs text-gray-500 space-y-1">
                    <p>✅ Поддержка TLauncher</p>
                    <p>✅ Без лицензии Minecraft</p>
                    <p>✅ Paper 1.20.4</p>
                  </div>
                </div>

                {/* Быстрая статистика */}
                <div className="md:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[
                    { label: 'Аптайм', value: status.uptime || '—', icon: '⏱️' },
                    { label: 'CPU', value: `${status.cpu?.toFixed(1) || 0}%`, icon: '💻' },
                    { label: 'Мир', value: 'world', icon: '🌍' },
                    { label: 'Режим', value: settings.gamemode, icon: '🎯' },
                  ].map((item, i) => (
                    <div key={i} className="glass-inner p-4 text-center card-hover">
                      <div className="text-2xl mb-2">{item.icon}</div>
                      <div className="text-lg font-bold text-gray-800">{item.value}</div>
                      <div className="text-xs text-gray-500">{item.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Консоль */}
          {tab === 'console' && (
            <div className="glass p-6 h-full flex flex-col gap-4">
              {/* Управление сервером */}
              <div className="flex flex-wrap gap-3">
                <button onClick={() => serverAction('start')} className="btn btn-green" disabled={status.online}>
                  {Icons.play} Запустить
                </button>
                <button onClick={() => serverAction('stop')} className="btn btn-red" disabled={!status.online}>
                  {Icons.stop} Остановить
                </button>
                <button onClick={() => serverAction('restart')} className="btn btn-yellow" disabled={!status.online}>
                  {Icons.refresh} Рестарт
                </button>
                
                <div className="flex-1" />
                
                <div className="flex items-center gap-2">
                  <div className={`status-dot ${status.online ? 'status-online' : 'status-offline'}`} />
                  <span className="text-sm text-gray-600">{status.online ? 'Онлайн' : 'Оффлайн'}</span>
                </div>
              </div>

              {/* Консоль */}
              <div className="console flex-1 min-h-[400px] flex flex-col">
                <div ref={logsRef} className="flex-1 p-4 overflow-y-auto text-green-400">
                  {logs.map((log, i) => (
                    <div key={i} className="py-0.5 hover:bg-white/5">
                      <span className="opacity-60">{log}</span>
                    </div>
                  ))}
                </div>
                
                <div className="p-3 border-t border-white/10 flex gap-2">
                  <input
                    type="text"
                    value={command}
                    onChange={e => setCommand(e.target.value)}
                    onKeyPress={e => e.key === 'Enter' && sendCommand()}
                    placeholder="Введите команду..."
                    className="flex-1 px-4 py-2 bg-white/10 rounded-lg text-white placeholder-gray-400 border border-white/10 focus:border-green-500 focus:outline-none"
                  />
                  <button onClick={sendCommand} className="btn btn-green">
                    {Icons.send}
                  </button>
                </div>
              </div>

              {/* Быстрые команды */}
              <div className="flex flex-wrap gap-2">
                {['list', 'tps', 'help', 'plugins', 'time set day', 'weather clear'].map(cmd => (
                  <button
                    key={cmd}
                    onClick={() => { setCommand(cmd); sendCommand(); }}
                    className="px-3 py-1.5 text-sm glass-inner hover:bg-white/30 text-gray-700 rounded-lg transition-all"
                  >
                    /{cmd}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Файлы */}
          {tab === 'files' && (
            <div className="glass p-6 h-full">
              <div className="flex items-center gap-2 mb-4">
                <button 
                  onClick={() => setCurrentPath('/')}
                  className="btn btn-glass text-sm"
                >
                  🏠 Корень
                </button>
                {currentPath !== '/' && (
                  <button 
                    onClick={() => setCurrentPath(currentPath.split('/').slice(0, -1).join('/') || '/')}
                    className="btn btn-glass text-sm"
                  >
                    ⬆️ Назад
                  </button>
                )}
                <span className="text-sm text-gray-500 ml-2 font-mono">{currentPath}</span>
              </div>

              <div className="grid gap-2">
                {files.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <p className="text-4xl mb-3">📁</p>
                    <p>Папка пуста или сервер не запущен</p>
                  </div>
                ) : (
                  files.map((file, i) => (
                    <div 
                      key={i}
                      onClick={() => file.isDirectory && setCurrentPath(currentPath === '/' ? `/${file.name}` : `${currentPath}/${file.name}`)}
                      className="glass-inner p-3 flex items-center gap-3 cursor-pointer hover:bg-white/40 transition-all"
                    >
                      {file.isDirectory ? Icons.folder : Icons.file}
                      <span className="flex-1 text-gray-800">{file.name}</span>
                      {!file.isDirectory && (
                        <span className="text-sm text-gray-400">{(file.size / 1024).toFixed(1)} KB</span>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Плагины */}
          {tab === 'plugins' && (
            <div className="glass p-6 h-full">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">🔌 Плагины</h2>
              <p className="text-sm text-gray-500 mb-4">Установи плагины в 1 клик</p>
              
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {plugins.map((plugin, i) => (
                  <div key={i} className="glass-inner p-4 card-hover">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-gray-800">{plugin.name}</h3>
                      {plugin.installed && <span className="badge badge-green">Установлен</span>}
                    </div>
                    <p className="text-sm text-gray-500 mb-3">{plugin.desc}</p>
                    <button
                      onClick={() => installPlugin(i)}
                      disabled={plugin.installed}
                      className={`btn w-full ${plugin.installed ? 'btn-glass opacity-50' : 'btn-green'}`}
                    >
                      {plugin.installed ? (
                        <>{Icons.check} Установлено</>
                      ) : (
                        <>{Icons.download} Установить</>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Настройки */}
          {tab === 'settings' && (
            <div className="glass p-6 h-full">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">⚙️ Настройки сервера</h2>
              
              <div className="grid sm:grid-cols-2 gap-6">
                {/* Текстовые поля */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-gray-600 mb-2">Название сервера (MOTD)</label>
                    <input
                      type="text"
                      value={settings.motd}
                      onChange={e => setSettings({ ...settings, motd: e.target.value })}
                      className="input"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm text-gray-600 mb-2">Максимум игроков</label>
                    <input
                      type="number"
                      value={settings.maxPlayers}
                      onChange={e => setSettings({ ...settings, maxPlayers: parseInt(e.target.value) })}
                      className="input"
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-gray-600 mb-2">Сложность</label>
                    <select
                      value={settings.difficulty}
                      onChange={e => setSettings({ ...settings, difficulty: e.target.value })}
                      className="input"
                    >
                      <option value="peaceful">Мирная</option>
                      <option value="easy">Легко</option>
                      <option value="normal">Нормально</option>
                      <option value="hard">Сложно</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm text-gray-600 mb-2">Режим игры</label>
                    <select
                      value={settings.gamemode}
                      onChange={e => setSettings({ ...settings, gamemode: e.target.value })}
                      className="input"
                    >
                      <option value="survival">Выживание</option>
                      <option value="creative">Креатив</option>
                      <option value="adventure">Приключение</option>
                      <option value="spectator">Наблюдатель</option>
                    </select>
                  </div>
                </div>

                {/* Переключатели */}
                <div className="space-y-4">
                  {[
                    { key: 'pvp', label: 'PvP', desc: 'Игроки могут атаковать друг друга' },
                    { key: 'onlineMode', label: 'Лицензия', desc: 'Выключи для TLauncher' },
                    { key: 'whitelist', label: 'Белый список', desc: 'Только приглашённые игроки' },
                  ].map(item => (
                    <div key={item.key} className="glass-inner p-4 flex items-center justify-between">
                      <div>
                        <div className="font-medium text-gray-800">{item.label}</div>
                        <div className="text-sm text-gray-500">{item.desc}</div>
                      </div>
                      <div
                        onClick={() => setSettings({ ...settings, [item.key]: !settings[item.key as keyof typeof settings] })}
                        className={`toggle ${settings[item.key as keyof typeof settings] ? 'active' : ''}`}
                      />
                    </div>
                  ))}

                  <button onClick={saveSettings} className="btn btn-green w-full mt-4">
                    💾 Сохранить настройки
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>

        {/* Footer */}
        <footer className="text-center py-2 text-sm text-white/60">
          © 2025 MineHost • Powered by Morfa
        </footer>
      </div>
    </div>
  );
}
