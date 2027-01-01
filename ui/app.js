(() => {
  'use strict';

  const ACCENT_HEX = {
    dark: {
      emerald: ['#1ed6a4', 'rgba(30,214,164,0.28)', '#5aa9ff'],
      cyan: ['#22d3ee', 'rgba(34,211,238,0.28)', '#60a5fa'],
      violet: ['#a78bfa', 'rgba(167,139,250,0.28)', '#60a5fa'],
      amber: ['#f59e0b', 'rgba(245,158,11,0.28)', '#60a5fa'],
      rose: ['#fb7185', 'rgba(251,113,133,0.28)', '#60a5fa'],
    },
    light: {
      emerald: ['#059669', 'rgba(5,150,105,0.22)', '#0284c7'],
      cyan: ['#0891b2', 'rgba(8,145,178,0.22)', '#2563eb'],
      violet: ['#7c3aed', 'rgba(124,58,237,0.20)', '#2563eb'],
      amber: ['#d97706', 'rgba(217,119,6,0.20)', '#0284c7'],
      rose: ['#e11d48', 'rgba(225,29,72,0.20)', '#0284c7'],
    },
  };

  const I18N = {
    en: {
      locale: 'en-US',
      units: ['B', 'KB', 'MB', 'GB', 'TB'],
      perSec: '/s',
      etaSec: 's', etaMin: 'm', etaHr: 'h', etaDay: 'd',
      state: {
        downloading: 'Downloading', seeding: 'Seeding', completed: 'Completed',
        paused: 'Paused', queued: 'Queued', checking: 'Checking', metadata: 'Metadata', error: 'Error',
      },
      addTorrent: 'Add .torrent', addTorrentTitle: 'Open .torrent file (Ctrl+O)', addMagnetTitle: 'Add magnet link (Ctrl+M)',
      filterAll: 'All', filterDownloading: 'Downloading', filterSeeding: 'Seeding',
      filterActive: 'Active', filterPaused: 'Paused', filterCompleted: 'Completed', filterError: 'Errors',
      categoriesLabel: 'Categories', noCategory: 'None',
      dhtStarting: 'DHT: starting...', dhtNodes: (n) => `DHT: ${n} nodes`, dhtOff: 'DHT: off',
      freeDisk: (s) => `Free: ${s}`, settings: 'Settings', limitBadge: 'Limit', turtleBadge: 'Alt',
      searchPlaceholder: 'Search torrents...', clear: 'Clear',
      turtleShort: 'Alt', createShort: 'Create',
      sortNewest: 'Newest first', sortName: 'By name', sortProgress: 'By progress', sortSpeed: 'By speed', sortSize: 'By size',
      resumeAll: 'All', resumeAllTitle: 'Resume all', pauseAll: 'Pause', pauseAllTitle: 'Pause all',
      emptyTitleHtml: 'Drop a <code>.torrent</code> file here',
      emptyDesc: 'Or pick a file manually. No ads, no subscriptions, no clutter — just fast downloads.',
      emptyChoose: 'Choose .torrent file', emptyMagnet: 'Paste magnet link',
      emptyHintHtml: 'Shortcuts: <kbd>Ctrl+O</kbd> open file · <kbd>Ctrl+M</kbd> magnet · <kbd>Space</kbd> pause',
      noMatches: 'No torrents match the selected filter or search.',
      waitingMeta: 'Waiting for metadata…', etaLeft: (s) => `Left: ${s}`, seedsPeers: (s, p) => `Seeds: ${s} · Peers: ${p}`,
      resume: 'Resume', pause: 'Pause', open: 'Open', openFolder: 'Open folder', remove: 'Remove',
      moveStorage: 'Move storage…', limits: 'Speed & ratio limits…', categoryMenu: 'Category',
      copyMagnet: 'Copy magnet link', copyHash: 'Copy Info-Hash', reannounce: 'Force reannounce',
      tabOverview: 'Overview', tabFiles: 'Files', tabTrackers: 'Trackers', tabPeers: 'Peers', tabSecurity: 'Security',
      secSecurity: 'Security', secSecurityDesc: 'Deep post-download scanning with Windows Defender, static analysis, and optional VirusTotal API v3.',
      autoScanTitle: 'Auto-scan after download completes', autoScanDesc: 'Runs in the background without blocking downloads.',
      scanDefenderTitle: 'Windows Defender deep local scan', scanDefenderDesc: 'Free, offline, no file-size limit (uses MpCmdRun.exe).',
      warnBeforeOpenTitle: 'Warn before opening flagged files', warnBeforeOpenDesc: 'Shows a safety confirmation if a scan reports threats or warnings.',
      scanVtTitle: 'VirusTotal API v3 cloud check', scanVtDesc: 'Checks SHA-256 hash against 70+ engines & cached sandbox verdicts (free key: 4 req/min, 500/day).',
      vtApiKeyLabel: 'VirusTotal API key (stored locally only)', show: 'Show', hide: 'Hide', testKey: 'Test key',
      vtKeyOk: 'API key is valid!', vtKeyTesting: 'Testing key…',
      vtUploadTitle: 'Upload unknown files (≤ 32 MB)', vtUploadDesc: 'Warning: free VirusTotal uploads are shared with researchers. Keep OFF for private files.',
      scanNow: 'Scan for threats', scanBtn: 'Scan now', openVtReport: 'Open VT report',
      scanClean: 'Clean', scanWarning: 'Warning', scanInfected: 'Threat', scanScanning: 'Scanning…', scanError: 'Scan error', scanNone: 'Not scanned yet',
      scanNoneSub: 'Click "Scan now" to run Windows Defender, digital signature, spoofed extension, and optional VirusTotal checks.',
      defLabel: 'Windows Defender', vtLabel: 'VirusTotal API v3', sigLabel: 'Digital signature', staticLabel: 'Static checks',
      secWarnTitle: 'Security warning', deleteFilesShort: 'Delete files', openAnyway: 'Open anyway',
      tScanStarted: 'Deep security scan started', tScanThreat: (n) => `Threat detected: ${n}`,
      noSpoof: 'No spoofed extensions or RLO tricks detected',
      hidePanel: 'Hide panel (Esc)', dropTitleHtml: 'Release the <code>.torrent</code> file',
      dropDesc: 'Choose folder and files before starting the download',
      ovDownloaded: 'Downloaded', ovUploaded: 'Uploaded / Ratio', ovSeedsPeers: 'Seeds / Peers', ovAdded: 'Added',
      ovSavePath: 'Save folder', ovSavePathTitle: 'Click to open folder', ovHash: 'Info-Hash (click to copy)', ovHashTitle: 'Click to copy Info-Hash',
      piecesTitle: 'Downloaded pieces map', recheck: 'Force recheck', seqOn: 'Sequential: ON', seqOff: 'Sequential: OFF',
      loadingFiles: 'Loading file list…', loadingTrackers: 'Loading trackers…', loadingPeers: 'Loading peers…',
      noMetaYet: 'Metadata not received yet. Waiting for peers.',
      filesHint: 'Uncheck files or folders to skip downloading', selectAllFull: 'Select all', selectNoneFull: 'Unselect all',
      noTrackers: 'No trackers listed (using DHT / PEX / LSD).',
      colTracker: 'Tracker', colStatus: 'Status', colTier: 'Tier', trackerOk: 'Working', trackerConn: 'Connecting…',
      addTrackerPlaceholder: 'udp://tracker.example:1337/announce', addTrackerBtn: 'Add tracker',
      copy: 'Copy', noPeers: 'No connected peers right now.', colClient: 'Client', colProgress: 'Progress', colDl: '↓ Speed', colUl: '↑ Speed',
      addModalTitle: 'Add torrent', addMetaSub: (n, sz, h) => `${n} file(s) · ${sz} · ${h}…`,
      saveFolder: 'Save folder', browse: 'Browse…', diskFreeHint: (s) => `Free disk space: ${s}`,
      categoryLabel: 'Category', filesLabel: 'Files', filesSelected: (a, b, sz) => `${a} of ${b} · ${sz}`,
      filterFilesPlaceholder: 'Filter files...', selectAll: 'All', selectNone: 'None',
      startNow: 'Start download immediately', startImmediately: 'Start immediately', sequential: 'Sequential download',
      cancel: 'Cancel', download: 'Download', magnetTitle: 'Add magnet link',
      magnetSub: 'File list will load automatically after peers connect', add: 'Add',
      removeTitle: 'Remove torrent', deleteFiles: 'Also delete downloaded files from disk',
      createTitle: 'Create .torrent file', createSub: 'Share any local file or folder via BitTorrent',
      sourceLabel: 'Source file or folder', pickFile: 'File…', pickFolder: 'Folder…',
      outputTorrentLabel: 'Output .torrent path', trackersLabel: 'Trackers (one URL per line)',
      pieceSizeLabel: 'Piece size', pieceAuto: 'Auto', commentLabel: 'Comment (optional)',
      privateTorrent: 'Private torrent (disable DHT/PEX)', seedAfterCreate: 'Start seeding after creating',
      createBtn: 'Create .torrent', creatingProgress: (p) => `Hashing pieces… ${p}%`, createDone: (p) => `Created: ${p}`,
      limitsTitle: 'Torrent limits', ratioLimitShort: 'Ratio limit (0 = ∞)', seedTimeShort: 'Seed min (0 = ∞)',
      settingsTitle: 'Settings', settingsSub: 'Customize RingTorrent — changes apply after saving',
      backToDownloads: 'Downloads', unsavedChanges: 'Unsaved changes', revert: 'Revert', saveChanges: 'Save changes',
      secGeneral: 'General', secGeneralDesc: 'Appearance, accent color, language, and default storage folder.',
      secDownloads: 'Downloads & Speed', secDownloadsDesc: 'Bandwidth limits, turtle mode, seeding limits, watch folder, and queue action.',
      secCategories: 'Categories', secCategoriesDesc: 'Organize downloads with tags and optional default folders per category.',
      secNetwork: 'Network & Privacy', secNetworkDesc: 'Peer discovery protocols, listening port, and encryption.',
      secWindows: 'Windows', secWindowsDesc: 'File & link associations, system tray, notifications, and startup.',
      secUpdates: 'Updates', secUpdatesDesc: 'Verified updates directly from GitHub Releases with SHA-256 check.',
      languageLabel: 'Language', languageDesc: 'Interface language updates instantly.',
      themeLabel: 'Theme', themeDesc: 'Follow Windows theme or choose Dark / Light.',
      themeAuto: 'Auto (System)', themeDark: 'Dark', themeLight: 'Light',
      accentLabel: 'Accent color', accentDesc: 'Personalize buttons, progress bars, and highlights.',
      defaultSaveFolder: 'Default download folder', resetTitle: 'Reset settings',
      resetDesc: 'Restore default preferences (keeps your torrents and files).', resetBtn: 'Reset defaults',
      dlLimitLabel: 'Download limit (KB/s, 0 = unlimited)', ulLimitLabel: 'Upload limit (KB/s, 0 = unlimited)',
      turtleDlLabel: 'Alt / Turtle download (KB/s)', turtleUlLabel: 'Alt / Turtle upload (KB/s)',
      maxActiveLabel: 'Max active downloads', maxConnsLabel: 'Max connections',
      defaultRatioLabel: 'Default share ratio limit (0 = ∞)', defaultSeedMinLabel: 'Default seed time (min, 0 = ∞)',
      stopOnComplete: 'Stop seeding after completion', stopOnCompleteDesc: 'Automatically pause torrents once they reach 100%.',
      watchFolderTitle: 'Watch folder', watchFolderDesc: 'Auto-add any .torrent file dropped into this folder.',
      afterQueueTitle: 'When all downloads finish', afterQueueDesc: 'Optional cancelable action after the active queue completes.',
      powerNone: 'Do nothing', powerNotify: 'Show notification', powerSleep: 'Sleep PC (20s delay)', powerShutdown: 'Shut down PC (60s delay)',
      powerBannerText: (a, s) => `All downloads finished — ${a === 'shutdown' ? 'shutting down' : 'sleeping'} in ${s}s`,
      encryptionLabel: 'Protocol encryption', encryptionDesc: 'Prefer encrypted BitTorrent connections.',
      encEnabled: 'Prefer encrypted', encForced: 'Require encrypted', encDisabled: 'Disabled',
      portLabel: 'Listen port (0 = random)', portDesc: 'TCP/UDP port for incoming peer connections.',
      dhtLabel: 'DHT (trackerless peers)', dhtDesc: 'Find peers directly even if a tracker is offline.',
      pexLabel: 'PEX (peer exchange)', pexDesc: 'Share peer lists with already connected peers.',
      lsdLabel: 'LSD (local peer discovery)', lsdDesc: 'Discover peers on your local Wi-Fi or LAN.',
      assocTitleHtml: 'Open <code>.torrent</code> with double-click',
      assocSub: 'Registers .torrent file association for the current user (no admin rights required)',
      assocLink: 'Link .torrent', assocLinked: 'Linked ✓',
      assocMagnetTitleHtml: 'Open <code>magnet:</code> links from browser', assocMagnetSub: 'Handles magnet links directly in RingTorrent.',
      assocMagnetLink: 'Link magnet:', assocMagnetLinked: 'Linked ✓',
      dataFolder: 'Data folder', dataFolderDesc: 'Stores settings and resume data outside OneDrive to prevent locks.',
      minTrayTitle: 'Minimize to system tray', minTrayDesc: 'Hide to notification area instead of taskbar when minimized.',
      closeTrayTitle: 'Close button hides to tray', closeTrayDesc: 'Keep downloading in background when closing the window.',
      autostartTitle: 'Start with Windows', autostartDesc: 'Launches silently in the system tray at login.',
      nativeNotifyTitle: 'Windows notifications', nativeNotifyDesc: 'Notify outside the app when downloads finish or updates arrive.',
      updatesTitle: 'RingTorrent', updateIdle: 'Ready to check for updates', updateChecking: 'Checking for updates…',
      updateUnconfigured: 'No update source configured.', updateUpToDate: (v) => `You are up to date (v${v})`,
      updateAvailable: (v) => `Update available: v${v}`, updateAvailableNoExe: (v) => `Update v${v} available (no .exe asset found)`,
      updateDownloading: (pct) => `Downloading update… ${pct}%`, updateReady: 'Update downloaded. Restart to apply.',
      updateError: (e) => `Update check failed: ${e}`, updateInvalidUrl: 'Enter a valid GitHub repo or HTTPS manifest URL.',
      checkUpdates: 'Check for updates', downloadUpdate: 'Download & install', restartUpdate: 'Restart & apply',
      autoCheckUpdates: 'Auto-check for updates (startup & every 6h)', autoCheckUpdatesDesc: 'Shows an in-app banner and dot badge when a new release is out.',
      updateSourceLabel: 'Update source (GitHub repo or manifest.json)',
      updateUrlPlaceholder: 'ring3labs/ringtorrent or manifest.json URL',
      bannerUpdateText: (v) => `New version available: RingTorrent v${v}`, bannerOpenUpdate: 'View & install', dismiss: 'Dismiss',
      winMinimize: 'Minimize', winMaximize: 'Maximize', winRestore: 'Restore', winClose: 'Close',
      close: 'Close', save: 'Save',
      tResumedAll: 'All downloads resumed', tPausedAll: 'All downloads paused', tRecheck: 'File recheck started',
      tReannounce: 'Reannounce sent to trackers', tTrackerAdded: 'Tracker added', tTrackerRemoved: 'Tracker removed',
      tSeqOn: 'Sequential download enabled', tSeqOff: 'Sequential download disabled',
      tCopied: 'Copied to clipboard', tCopyFail: 'Could not copy to clipboard',
      tPickOneFile: 'Select at least one file to download', tAdded: 'Torrent added',
      tInvalidMagnet: 'Enter a valid magnet link (starts with magnet:?)', tMagnetAdded: 'Magnet link added',
      tRemovedWithFiles: 'Torrent and files removed', tRemoved: 'Torrent removed from list',
      tSettingsSaved: 'Settings saved', tResetDone: 'Settings reset to defaults',
      tAssociated: '.torrent linked to RingTorrent', tMagnetAssociated: 'magnet: protocol linked to RingTorrent',
      tOnlyTorrent: 'Only .torrent files are supported', tReadFail: (e) => `Failed to read file: ${e}`,
      tCompleted: (n) => `Download complete: ${n}`, tVerifiedExisting: (n) => `File already on disk — hash verified: ${n}`,
      tUpdateToast: (v) => `Update available: v${v} (click to open)`, tUpdateNotFrozen: 'Self-update works only in packaged RingTorrent.exe',
      tTurtleOn: 'Alt speed (Turtle) mode ON', tTurtleOff: 'Alt speed (Turtle) mode OFF',
      tMoved: 'Storage moved', tLimitsSaved: 'Torrent limits saved', tPowerCancelled: 'Scheduled power action cancelled',
      tCatNoName: 'Enter a category name', tNoMagnet: 'Magnet link not available yet',
    },
    ru: {
      locale: 'ru-RU',
      units: ['Б', 'КБ', 'МБ', 'ГБ', 'ТБ'],
      perSec: '/с',
      etaSec: 'с', etaMin: 'мин', etaHr: 'ч', etaDay: 'д',
      state: {
        downloading: 'Загрузка', seeding: 'Раздача', completed: 'Готово',
        paused: 'Пауза', queued: 'В очереди', checking: 'Проверка', metadata: 'Метаданные', error: 'Ошибка',
      },
      addTorrent: 'Добавить .torrent', addTorrentTitle: 'Открыть .torrent файл (Ctrl+O)', addMagnetTitle: 'Добавить magnet-ссылку (Ctrl+M)',
      filterAll: 'Все', filterDownloading: 'Загружаются', filterSeeding: 'Раздаются',
      filterActive: 'Активные', filterPaused: 'На паузе', filterCompleted: 'Завершённые', filterError: 'Ошибки',
      categoriesLabel: 'Категории', noCategory: 'Без категории',
      dhtStarting: 'DHT: запуск...', dhtNodes: (n) => `DHT: ${n} узл.`, dhtOff: 'DHT: выкл.',
      freeDisk: (s) => `Свободно: ${s}`, settings: 'Настройки', limitBadge: 'Лимит', turtleBadge: 'Альт',
      searchPlaceholder: 'Поиск по названию...', clear: 'Очистить',
      turtleShort: 'Альт', createShort: 'Создать',
      sortNewest: 'Сначала новые', sortName: 'По имени', sortProgress: 'По прогрессу', sortSpeed: 'По скорости', sortSize: 'По размеру',
      resumeAll: 'Все', resumeAllTitle: 'Возобновить все', pauseAll: 'Пауза', pauseAllTitle: 'Поставить все на паузу',
      emptyTitleHtml: 'Перетащите <code>.torrent</code> файл сюда',
      emptyDesc: 'Или выберите файл вручную. Никакой рекламы, подписок и лишних окон — только быстрые загрузки.',
      emptyChoose: 'Выбрать .torrent файл', emptyMagnet: 'Вставить magnet-ссылку',
      emptyHintHtml: 'Горячие клавиши: <kbd>Ctrl+O</kbd> открыть файл · <kbd>Ctrl+M</kbd> magnet · <kbd>Space</kbd> пауза',
      noMatches: 'Ничего не найдено по выбранному фильтру или поиску.',
      waitingMeta: 'Ожидание метаданных…', etaLeft: (s) => `Осталось: ${s}`, seedsPeers: (s, p) => `Сиды: ${s} · Пиры: ${p}`,
      resume: 'Возобновить', pause: 'Пауза', open: 'Открыть', openFolder: 'Открыть папку', remove: 'Удалить',
      moveStorage: 'Переместить папку…', limits: 'Лимиты скорости и ratio…', categoryMenu: 'Категория',
      copyMagnet: 'Копировать magnet-ссылку', copyHash: 'Копировать Info-Hash', reannounce: 'Опросить трекеры',
      tabOverview: 'Обзор', tabFiles: 'Файлы', tabTrackers: 'Трекеры', tabPeers: 'Пиры', tabSecurity: 'Безопасность',
      secSecurity: 'Безопасность', secSecurityDesc: 'Глубокая проверка после загрузки: Windows Defender, статический анализ и опциональный VirusTotal API v3.',
      autoScanTitle: 'Автопроверка после завершения загрузки', autoScanDesc: 'Работает в фоне и не тормозит скачивания.',
      scanDefenderTitle: 'Глубокая проверка Windows Defender', scanDefenderDesc: 'Бесплатно, локально, без лимита размера (MpCmdRun.exe).',
      warnBeforeOpenTitle: 'Предупреждать перед открытием подозрительных файлов', warnBeforeOpenDesc: 'Покажет подтверждение, если найдена угроза или нет подписи.',
      scanVtTitle: 'Облачная проверка VirusTotal API v3', scanVtDesc: 'Проверяет SHA-256 по 70+ антивирусам и кэшу песочниц (бесплатно: 4 запроса/мин, 500/день).',
      vtApiKeyLabel: 'API-ключ VirusTotal (хранится только локально)', show: 'Показать', hide: 'Скрыть', testKey: 'Проверить',
      vtKeyOk: 'Ключ работает!', vtKeyTesting: 'Проверка ключа…',
      vtUploadTitle: 'Отправлять неизвестные файлы (≤ 32 МБ)', vtUploadDesc: 'Внимание: на бесплатном VirusTotal загруженные файлы видны исследователям. Выключите для личных файлов.',
      scanNow: 'Проверить на угрозы', scanBtn: 'Проверить', openVtReport: 'Отчёт VT',
      scanClean: 'Чисто', scanWarning: 'Внимание', scanInfected: 'Угроза', scanScanning: 'Проверка…', scanError: 'Ошибка проверки', scanNone: 'Ещё не проверялось',
      scanNoneSub: 'Нажмите «Проверить», чтобы запустить Windows Defender, проверку подписи, подменённых расширений и VirusTotal.',
      defLabel: 'Windows Defender', vtLabel: 'VirusTotal API v3', sigLabel: 'Цифровая подпись', staticLabel: 'Статический анализ',
      secWarnTitle: 'Предупреждение безопасности', deleteFilesShort: 'Удалить файлы', openAnyway: 'Всё равно открыть',
      tScanStarted: 'Запущена глубокая проверка', tScanThreat: (n) => `Обнаружена угроза: ${n}`,
      noSpoof: 'Подменённых расширений и RLO-трюков не найдено',
      hidePanel: 'Скрыть панель (Esc)', dropTitleHtml: 'Отпустите <code>.torrent</code> файл',
      dropDesc: 'Откроется выбор папки и файлов перед началом загрузки',
      ovDownloaded: 'Скачано', ovUploaded: 'Отдано / Рейтинг', ovSeedsPeers: 'Сиды / Пиры', ovAdded: 'Добавлен',
      ovSavePath: 'Папка сохранения', ovSavePathTitle: 'Нажмите, чтобы открыть папку', ovHash: 'Info-Hash (нажмите для копирования)', ovHashTitle: 'Нажмите, чтобы скопировать Info-Hash',
      piecesTitle: 'Карта скачанных частей', recheck: 'Перехешировать', seqOn: 'Последовательно: ВКЛ', seqOff: 'Последовательно: ВЫКЛ',
      loadingFiles: 'Загрузка списка файлов…', loadingTrackers: 'Загрузка трекеров…', loadingPeers: 'Загрузка пиров…',
      noMetaYet: 'Метаданные ещё не получены. Подождите подключения к пирам.',
      filesHint: 'Снимите галочку с файла или папки, чтобы пропустить', selectAllFull: 'Выбрать все', selectNoneFull: 'Снять все',
      noTrackers: 'Трекеры не указаны (используются DHT / PEX / LSD).',
      colTracker: 'Трекер', colStatus: 'Статус', colTier: 'Уровень', trackerOk: 'Работает', trackerConn: 'Подключение…',
      addTrackerPlaceholder: 'udp://tracker.example:1337/announce', addTrackerBtn: 'Добавить трекер',
      copy: 'Копия', noPeers: 'Сейчас нет подключённых пиров.', colClient: 'Клиент', colProgress: 'Прогресс', colDl: '↓ Скорость', colUl: '↑ Скорость',
      addModalTitle: 'Добавить торрент', addMetaSub: (n, sz, h) => `${n} файл(ов) · ${sz} · ${h}…`,
      saveFolder: 'Папка сохранения', browse: 'Обзор…', diskFreeHint: (s) => `Свободно на диске: ${s}`,
      categoryLabel: 'Категория', filesLabel: 'Файлы', filesSelected: (a, b, sz) => `${a} из ${b} · ${sz}`,
      filterFilesPlaceholder: 'Фильтр файлов...', selectAll: 'Все', selectNone: 'Ни одного',
      startNow: 'Запустить загрузку сразу', startImmediately: 'Запустить сразу', sequential: 'Последовательная загрузка',
      cancel: 'Отмена', download: 'Скачать', magnetTitle: 'Добавить magnet-ссылку',
      magnetSub: 'Список файлов подтянется автоматически после поиска пиров', add: 'Добавить',
      removeTitle: 'Удалить торрент', deleteFiles: 'Также удалить скачанные файлы с диска',
      createTitle: 'Создать .torrent файл', createSub: 'Поделитесь любым файлом или папкой через BitTorrent',
      sourceLabel: 'Исходный файл или папка', pickFile: 'Файл…', pickFolder: 'Папка…',
      outputTorrentLabel: 'Куда сохранить .torrent', trackersLabel: 'Трекеры (по одному URL в строке)',
      pieceSizeLabel: 'Размер куска', pieceAuto: 'Авто', commentLabel: 'Комментарий (необязательно)',
      privateTorrent: 'Приватный торрент (без DHT/PEX)', seedAfterCreate: 'Начать раздачу после создания',
      createBtn: 'Создать .torrent', creatingProgress: (p) => `Хеширование… ${p}%`, createDone: (p) => `Готово: ${p}`,
      limitsTitle: 'Лимиты торрента', ratioLimitShort: 'Лимит Ratio (0 = ∞)', seedTimeShort: 'Раздача мин (0 = ∞)',
      settingsTitle: 'Настройки', settingsSub: 'Настройка RingTorrent — изменения сохраняются кнопкой справа',
      backToDownloads: 'Загрузки', unsavedChanges: 'Есть изменения', revert: 'Сбросить', saveChanges: 'Сохранить',
      secGeneral: 'Общие', secGeneralDesc: 'Внешний вид, акцентный цвет, язык и папка загрузки по умолчанию.',
      secDownloads: 'Загрузки и скорость', secDownloadsDesc: 'Лимиты скорости, «Черепаха», лимиты раздачи, watch-папка и автодействие.',
      secCategories: 'Категории', secCategoriesDesc: 'Теги для раздач и отдельные папки сохранения по категориям.',
      secNetwork: 'Сеть и приватность', secNetworkDesc: 'Поиск пиров, порт прослушивания и шифрование.',
      secWindows: 'Windows', secWindowsDesc: 'Ассоциации файлов и ссылок, трей, уведомления и автозапуск.',
      secUpdates: 'Обновления', secUpdatesDesc: 'Проверенные обновления из GitHub Releases с SHA-256.',
      languageLabel: 'Язык', languageDesc: 'Язык интерфейса переключается мгновенно.',
      themeLabel: 'Тема оформления', themeDesc: 'Следовать теме Windows или выбрать вручную.',
      themeAuto: 'Авто (системная)', themeDark: 'Тёмная', themeLight: 'Светлая',
      accentLabel: 'Акцентный цвет', accentDesc: 'Цвет кнопок, прогресс-баров и выделения.',
      defaultSaveFolder: 'Папка загрузки по умолчанию', resetTitle: 'Сброс настроек',
      resetDesc: 'Вернуть стандартные параметры (торренты и файлы сохранятся).', resetBtn: 'Сбросить',
      dlLimitLabel: 'Лимит загрузки (КБ/с, 0 = без лимита)', ulLimitLabel: 'Лимит отдачи (КБ/с, 0 = без лимита)',
      turtleDlLabel: 'Альт. загрузка (КБ/с)', turtleUlLabel: 'Альт. отдача (КБ/с)',
      maxActiveLabel: 'Макс. активных загрузок', maxConnsLabel: 'Макс. соединений',
      defaultRatioLabel: 'Лимит Ratio по умолчанию (0 = ∞)', defaultSeedMinLabel: 'Время раздачи мин (0 = ∞)',
      stopOnComplete: 'Останавливать раздачу после скачивания', stopOnCompleteDesc: 'Автоматически ставить на паузу после 100%.',
      watchFolderTitle: 'Папка автоподхвата (Watch folder)', watchFolderDesc: 'Автоматически добавляет любой .torrent из этой папки.',
      afterQueueTitle: 'После завершения всех загрузок', afterQueueDesc: 'Действие с отсчётом и возможностью отмены.',
      powerNone: 'Ничего не делать', powerNotify: 'Показать уведомление', powerSleep: 'Сон ПК (через 20 с)', powerShutdown: 'Выключение ПК (через 60 с)',
      powerBannerText: (a, s) => `Все загрузки завершены — ${a === 'shutdown' ? 'выключение' : 'сон'} через ${s} с`,
      encryptionLabel: 'Шифрование протокола', encryptionDesc: 'Предпочитать шифрованные BitTorrent-соединения.',
      encEnabled: 'Предпочитать шифрование', encForced: 'Только шифрованные', encDisabled: 'Отключено',
      portLabel: 'Порт прослушивания (0 = случайно)', portDesc: 'TCP/UDP порт для входящих подключений пиров.',
      dhtLabel: 'DHT (поиск пиров без трекера)', dhtDesc: 'Находит пиров даже если трекер недоступен.',
      pexLabel: 'PEX (обмен пирами)', pexDesc: 'Обмен списками пиров с подключёнными участниками.',
      lsdLabel: 'LSD (поиск в локальной сети)', lsdDesc: 'Поиск пиров внутри вашей Wi-Fi или LAN сети.',
      assocTitleHtml: 'Открывать <code>.torrent</code> двойным кликом',
      assocSub: 'Привязывает расширение .torrent к этому приложению для текущего пользователя (без прав администратора)',
      assocLink: 'Связать .torrent', assocLinked: 'Привязано ✓',
      assocMagnetTitleHtml: 'Открывать <code>magnet:</code> ссылки из браузера', assocMagnetSub: 'Перехватывает magnet-ссылки напрямую в RingTorrent.',
      assocMagnetLink: 'Связать magnet:', assocMagnetLinked: 'Привязано ✓',
      dataFolder: 'Папка данных', dataFolderDesc: 'Хранит настройки и прогресс вне OneDrive без блокировок.',
      minTrayTitle: 'Сворачивать в трей', minTrayDesc: 'Убирать иконку в область уведомлений вместо панели задач.',
      closeTrayTitle: 'Закрытие прячет в трей', closeTrayDesc: 'Продолжать загрузки в фоне при закрытии окна.',
      autostartTitle: 'Автозапуск с Windows', autostartDesc: 'Тихо запускается в трее при входе в систему.',
      nativeNotifyTitle: 'Уведомления Windows', nativeNotifyDesc: 'Сообщать вне окна о завершении загрузок и обновлениях.',
      updatesTitle: 'RingTorrent', updateIdle: 'Готово к проверке обновлений', updateChecking: 'Проверка обновлений…',
      updateUnconfigured: 'Источник обновлений не указан.', updateUpToDate: (v) => `Установлена последняя версия (v${v})`,
      updateAvailable: (v) => `Доступно обновление: v${v}`, updateAvailableNoExe: (v) => `Доступна версия v${v} (файл .exe не найден)`,
      updateDownloading: (pct) => `Скачивание обновления… ${pct}%`, updateReady: 'Обновление скачано. Перезапустите для установки.',
      updateError: (e) => `Ошибка проверки: ${e}`, updateInvalidUrl: 'Укажите корректный GitHub (owner/repo) или HTTPS manifest.json.',
      checkUpdates: 'Проверить обновления', downloadUpdate: 'Скачать и установить', restartUpdate: 'Перезапустить',
      autoCheckUpdates: 'Проверять обновления (при запуске и каждые 6 ч)', autoCheckUpdatesDesc: 'Показывает баннер и точку на кнопке настроек при выходе релиза.',
      updateSourceLabel: 'Источник обновлений (GitHub или manifest.json)',
      updateUrlPlaceholder: 'ring3labs/ringtorrent или ссылка на manifest.json',
      bannerUpdateText: (v) => `Доступна новая версия: RingTorrent v${v}`, bannerOpenUpdate: 'Открыть и обновить', dismiss: 'Скрыть',
      winMinimize: 'Свернуть', winMaximize: 'Развернуть', winRestore: 'Восстановить', winClose: 'Закрыть',
      close: 'Закрыть', save: 'Сохранить',
      tResumedAll: 'Все загрузки возобновлены', tPausedAll: 'Все загрузки на паузе', tRecheck: 'Запущена проверка файлов',
      tReannounce: 'Запрос к трекерам отправлен', tTrackerAdded: 'Трекер добавлен', tTrackerRemoved: 'Трекер удалён',
      tSeqOn: 'Последовательная загрузка включена', tSeqOff: 'Последовательная загрузка выключена',
      tCopied: 'Скопировано в буфер', tCopyFail: 'Не удалось скопировать',
      tPickOneFile: 'Выберите хотя бы один файл для загрузки', tAdded: 'Торрент добавлен',
      tInvalidMagnet: 'Введите корректную magnet-ссылку (начинается с magnet:?)', tMagnetAdded: 'Magnet-ссылка добавлена',
      tRemovedWithFiles: 'Торрент и файлы удалены', tRemoved: 'Торрент удалён из списка',
      tSettingsSaved: 'Настройки сохранены', tResetDone: 'Настройки сброшены',
      tAssociated: '.torrent привязан к RingTorrent', tMagnetAssociated: 'magnet: привязан к RingTorrent',
      tOnlyTorrent: 'Поддерживаются только файлы с расширением .torrent', tReadFail: (e) => `Не удалось прочитать файл: ${e}`,
      tCompleted: (n) => `Загрузка завершена: ${n}`, tVerifiedExisting: (n) => `Файл уже есть на диске — проверен по хешу: ${n}`,
      tUpdateToast: (v) => `Доступно обновление: v${v} (нажмите)`, tUpdateNotFrozen: 'Самообновление работает только в собранном RingTorrent.exe',
      tTurtleOn: 'Режим «Черепаха» ВКЛ', tTurtleOff: 'Режим «Черепаха» ВЫКЛ',
      tMoved: 'Папка перемещена', tLimitsSaved: 'Лимиты торрента сохранены', tPowerCancelled: 'Запланированное действие отменено',
      tCatNoName: 'Введите название категории', tNoMagnet: 'Magnet-ссылка пока недоступна',
    },
  };

  const state = {
    lang: 'en', themePref: 'auto', resolvedTheme: 'dark', sysTheme: 'dark', accent: 'emerald',
    appVersion: '2.1.0', view: 'torrents', settingsSection: 'general', settingsDirty: false, isMaximized: false,
    isAssociated: false, isMagnetAssociated: false,
    torrents: [], categories: [], draftCategories: [], stats: null,
    filter: 'all', categoryFilter: '', search: '', sort: 'added_desc',
    selectedId: null, activeTab: 'overview', details: null,
    dlHistory: new Array(60).fill(0), ulHistory: new Array(60).fill(0),
    pendingAdd: null, removeId: null, limitsId: null, secWarnId: null, settings: null,
    pollTimer: null, detailTimer: null, updatePollTimer: null, createPollTimer: null, updateCheckInterval: null, powerTickTimer: null,
    availableUpdate: null, bannerDismissedVersion: '', lastToastedVersion: '',
    prevStates: new Map(), dragDepth: 0,
    lastInspectorOverviewSig: '', lastInspectorDetailsSig: '',
    collapsedAddDirs: new Set(), collapsedInspDirs: new Set(),
  };

  const $ = (id) => document.getElementById(id);
  const t = () => I18N[state.lang] || I18N.en;
  const api = () => (window.pywebview && window.pywebview.api ? window.pywebview.api : null);

  function escapeHtml(str) {
    return String(str ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function fmtBytes(bytes) {
    const L = t();
    const n = Number(bytes) || 0;
    if (n <= 0) return `0 ${L.units[0]}`;
    const i = Math.min(L.units.length - 1, Math.floor(Math.log(n) / Math.log(1024)));
    const val = n / Math.pow(1024, i);
    return `${val.toFixed(i === 0 ? 0 : val >= 100 ? 0 : 1)} ${L.units[i]}`;
  }
  const fmtSpeed = (bps) => `${fmtBytes(bps)}${t().perSec}`;
  function fmtEta(sec) {
    const L = t(); const s = Number(sec);
    if (!Number.isFinite(s) || s < 0 || s > 365 * 86400) return '∞';
    if (s < 60) return `${Math.round(s)} ${L.etaSec}`;
    if (s < 3600) return `${Math.floor(s / 60)} ${L.etaMin} ${Math.round(s % 60)} ${L.etaSec}`;
    if (s < 86400) return `${Math.floor(s / 3600)} ${L.etaHr} ${Math.floor((s % 3600) / 60)} ${L.etaMin}`;
    return `${Math.floor(s / 86400)} ${L.etaDay} ${Math.floor((s % 86400) / 3600)} ${L.etaHr}`;
  }
  function fmtDate(ts) {
    if (!ts) return '—';
    return new Date(ts * 1000).toLocaleString(t().locale, { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  function applyAccent(accent) {
    const clean = ['emerald', 'cyan', 'violet', 'amber', 'rose'].includes(accent) ? accent : 'emerald';
    state.accent = clean;
    document.documentElement.setAttribute('data-accent', clean);
    document.querySelectorAll('#accentSwatches .swatch').forEach((b) => {
      b.classList.toggle('active', b.dataset.accent === clean);
    });
    drawSpeedChart();
  }

  function applyTheme(pref, { syncNative = true } = {}) {
    const clean = (pref === 'light' || pref === 'dark') ? pref : 'auto';
    state.themePref = clean;
    const mqLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
    const resolved = clean === 'auto' ? (state.sysTheme || (mqLight ? 'light' : 'dark')) : clean;
    state.resolvedTheme = resolved;
    document.documentElement.setAttribute('data-theme', resolved);
    drawSpeedChart();
    if (syncNative) api()?.apply_theme_chrome(resolved);
  }

  function applyLanguage(lang) {
    state.lang = lang === 'ru' ? 'ru' : 'en';
    const L = t();
    document.documentElement.lang = state.lang;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.getAttribute('data-i18n');
      if (typeof L[k] === 'string') el.textContent = L[k];
    });
    $('btnAddTorrent').title = L.addTorrentTitle;
    $('btnAddMagnet').title = L.addMagnetTitle;
    $('searchInput').placeholder = L.searchPlaceholder;
    $('searchClear').title = L.clear;
    $('btnResumeAll').title = L.resumeAllTitle;
    $('btnPauseAll').title = L.pauseAllTitle;
    $('btnCloseInspector').title = L.hidePanel;
    $('addFileSearch').placeholder = L.filterFilesPlaceholder;
    $('setUpdateUrl').placeholder = L.updateUrlPlaceholder;
    $('btnBannerDismiss').title = L.dismiss;
    $('emptyTitle').innerHTML = L.emptyTitleHtml;
    $('emptyHint').innerHTML = L.emptyHintHtml;
    $('dropTitle').innerHTML = L.dropTitleHtml;
    $('assocTitle').innerHTML = L.assocTitleHtml;
    $('assocMagnetTitle').innerHTML = L.assocMagnetTitleHtml;
    $('tbVer').textContent = `v${state.appVersion}`;
    $('appVersionBadge').textContent = `v${state.appVersion}`;
    $('btnAssociate').textContent = state.isAssociated ? L.assocLinked : L.assocLink;
    $('btnAssociateMagnet').textContent = state.isMagnetAssociated ? L.assocMagnetLinked : L.assocMagnetLink;
    $('winMin').title = L.winMinimize;
    $('winMax').title = state.isMaximized ? L.winRestore : L.winMaximize;
    $('winClose').title = L.winClose;
    if (state.availableUpdate) $('updateBannerText').textContent = L.bannerUpdateText(state.availableUpdate.latest_version);
    refreshAllSelects();
    renderCategoriesNav();
    renderSettingsCategories();
    if (state.stats) {
      $('globalDlSpeed').textContent = fmtSpeed(state.stats.dl_speed);
      $('globalUlSpeed').textContent = fmtSpeed(state.stats.ul_speed);
      $('dhtStatus').textContent = state.stats.dht_enabled ? L.dhtNodes(state.stats.dht_nodes) : L.dhtOff;
      $('diskFree').textContent = L.freeDisk(fmtBytes(state.stats.disk_free));
    }
    state.lastInspectorOverviewSig = '';
    state.lastInspectorDetailsSig = '';
    renderList();
    if (state.selectedId) renderInspector();
    if (state.pendingAdd) renderAddFiles();
  }

  function toast(msg, kind = 'info', options = {}) {
    const el = document.createElement('div');
    el.className = `toast ${kind}${options.onClick ? ' clickable' : ''}`;
    el.textContent = msg;
    const dismiss = () => {
      el.style.opacity = '0'; el.style.transform = 'translateY(6px)';
      el.style.transition = 'opacity 0.2s, transform 0.2s';
      setTimeout(() => el.remove(), 220);
    };
    if (options.onClick) el.addEventListener('click', () => { options.onClick(); dismiss(); });
    $('toastStack').appendChild(el);
    setTimeout(dismiss, options.duration || 3600);
  }

  const openModal = (id) => $(id).classList.remove('hidden');
  function closeModal(id) {
    $(id).classList.add('hidden');
    if (id === 'addModal') state.pendingAdd = null;
    if (id === 'removeModal') state.removeId = null;
    if (id === 'limitsModal') state.limitsId = null;
    if (id === 'secWarnModal') state.secWarnId = null;
  }
  const anyModalOpen = () => ['addModal', 'magnetModal', 'removeModal', 'createModal', 'limitsModal', 'secWarnModal'].some((id) => !$(id).classList.contains('hidden'));

  // ---- Custom Dropdowns (.cselect) ----
  const selectRegistry = new Map();
  function closeAllSelects(except = null) {
    for (const [id, entry] of selectRegistry.entries()) {
      if (id !== except) entry.el.classList.remove('open', 'flip-up');
    }
  }
  function mountSelect(elId, getOptions, onChange) {
    const el = $(elId);
    if (!el) return;
    const entry = {
      el, value: el.dataset.value || '', getOptions, onChange,
      render() {
        const opts = this.getOptions();
        const current = opts.find((o) => o.value === this.value) || opts[0];
        if (current) this.value = current.value;
        this.el.dataset.value = this.value;
        this.el.innerHTML = `
          <button type="button" class="cselect-trigger" aria-haspopup="listbox">
            <span class="cselect-label">${escapeHtml(current ? current.label : '')}</span>
            <svg class="cselect-chevron" viewBox="0 0 16 16" fill="none"><path d="m4 6 4 4 4-4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
          <div class="cselect-menu" role="listbox">
            ${opts.map((o) => `
              <button type="button" class="cselect-opt ${o.value === this.value ? 'selected' : ''}" data-opt="${escapeHtml(o.value)}">
                <span>${escapeHtml(o.label)}</span>
                <svg class="cselect-check" viewBox="0 0 16 16" fill="none"><path d="m3.5 8.2 3 3 6-6.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
              </button>`).join('')}
          </div>`;
        const trigger = this.el.querySelector('.cselect-trigger');
        trigger.addEventListener('click', (e) => {
          e.stopPropagation();
          const open = !this.el.classList.contains('open');
          closeAllSelects(elId);
          if (open) {
            const rect = trigger.getBoundingClientRect();
            this.el.classList.toggle('flip-up', window.innerHeight - rect.bottom < 220 && rect.top > 220);
            this.el.classList.add('open');
          }
        });
        this.el.querySelectorAll('.cselect-opt').forEach((btn) => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const val = btn.dataset.opt;
            const changed = val !== this.value;
            this.value = val; this.el.dataset.value = val;
            this.el.classList.remove('open', 'flip-up');
            this.render();
            if (changed && this.onChange) this.onChange(val);
          });
        });
      },
      setValue(val) { this.value = String(val ?? ''); this.el.dataset.value = this.value; this.render(); },
    };
    selectRegistry.set(elId, entry);
    entry.render();
    return entry;
  }
  const refreshAllSelects = () => { for (const e of selectRegistry.values()) e.render(); };
  const getSelectValue = (id) => selectRegistry.get(id)?.value ?? '';
  const setSelectValue = (id, v) => selectRegistry.get(id)?.setValue(v);

  function updateMaximizeIcon(isMax) {
    state.isMaximized = !!isMax;
    $('winMaxIcon').innerHTML = isMax
      ? '<path d="M3.5 4.3V3a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H8.2" stroke="currentColor" stroke-width="1.15"/><rect x="1.8" y="3.8" width="6.5" height="6.5" rx="1.2" stroke="currentColor" stroke-width="1.15"/>'
      : '<rect x="2" y="2" width="8" height="8" rx="1.4" stroke="currentColor" stroke-width="1.15"/>';
    $('winMax').title = isMax ? t().winRestore : t().winMaximize;
  }

  // ---- Sparkline ----
  function drawSpeedChart() {
    const canvas = $('speedCanvas');
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth || 190;
    const h = canvas.clientHeight || 58;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const isLight = state.resolvedTheme === 'light';
    ctx.strokeStyle = isLight ? 'rgba(15,23,42,0.07)' : 'rgba(255,255,255,0.045)';
    ctx.lineWidth = 1;
    for (let i = 1; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(0, (h / 3) * i); ctx.lineTo(w, (h / 3) * i); ctx.stroke();
    }
    const [dlColor, dlFill, ulColor] = (ACCENT_HEX[isLight ? 'light' : 'dark'][state.accent]) || ACCENT_HEX.dark.emerald;
    const maxVal = Math.max(10240, ...state.dlHistory, ...state.ulHistory) * 1.15;
    const stepX = w / (state.dlHistory.length - 1);
    const draw = (arr, color, fillTop) => {
      ctx.beginPath();
      arr.forEach((v, i) => {
        const x = i * stepX;
        const y = h - 3 - Math.min(1, v / maxVal) * (h - 9);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = color; ctx.lineWidth = 1.75; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke();
      if (fillTop) {
        ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath();
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, fillTop); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.fill();
      }
    };
    draw(state.ulHistory, ulColor, null);
    draw(state.dlHistory, dlColor, dlFill);
  }

  // ---- Categories ----
  function catOptionsForSelect() {
    const out = [{ value: '', label: t().noCategory }];
    for (const c of state.categories) out.push({ value: c.id, label: c.name });
    return out;
  }
  function catName(id) {
    const c = state.categories.find((x) => x.id === id);
    return c ? c.name : id;
  }
  function renderCategoriesNav() {
    const el = $('catNavList');
    if (!el) return;
    el.innerHTML = state.categories.map((c) => {
      const cnt = state.torrents.filter((x) => x.category === c.id).length;
      const active = state.categoryFilter === c.id && state.view === 'torrents';
      return `
        <button class="nav-item ${active ? 'active' : ''}" data-cat="${escapeHtml(c.id)}">
          <span class="cat-dot"></span>
          <span class="nav-label">${escapeHtml(c.name)}</span>
          <span class="nav-count">${cnt}</span>
        </button>`;
    }).join('');
  }
  function renderSettingsCategories() {
    const el = $('settingsCatsList');
    if (!el) return;
    el.innerHTML = state.draftCategories.map((c, idx) => `
      <div class="cat-edit-row">
        <span class="cat-dot"></span>
        <span class="cat-edit-name">${escapeHtml(c.name)}</span>
        <span class="cat-edit-path" title="${escapeHtml(c.save_path || '')}">${escapeHtml(c.save_path || '—')}</span>
        <button type="button" class="icon-btn-tiny" data-del-cat="${idx}" title="${escapeHtml(t().remove)}">✕</button>
      </div>`).join('');
  }

  // ---- Filtering & List ----
  function matchesFilter(item, f) {
    if (f === 'all') return true;
    if (f === 'downloading') return ['downloading', 'metadata', 'checking'].includes(item.state);
    if (f === 'seeding') return item.state === 'seeding';
    if (f === 'active') return item.dl_speed > 0 || item.ul_speed > 0 || ['downloading', 'checking', 'metadata'].includes(item.state);
    if (f === 'paused') return item.state === 'paused' || item.state === 'queued';
    if (f === 'completed') return item.progress >= 0.9999 && item.state !== 'error';
    if (f === 'error') return item.state === 'error';
    return true;
  }
  function updateCounts() {
    const keys = ['all', 'downloading', 'seeding', 'active', 'paused', 'completed', 'error'];
    for (const k of keys) {
      const el = document.querySelector(`[data-count="${k}"]`);
      if (el) el.textContent = state.torrents.filter((x) => matchesFilter(x, k)).length;
    }
    renderCategoriesNav();
  }
  function getVisibleTorrents() {
    const q = state.search.trim().toLowerCase();
    const list = state.torrents.filter((item) => {
      if (state.categoryFilter && item.category !== state.categoryFilter) return false;
      if (!state.categoryFilter && !matchesFilter(item, state.filter)) return false;
      if (q && !item.name.toLowerCase().includes(q)) return false;
      return true;
    });
    if (state.sort === 'name_asc') list.sort((a, b) => a.name.localeCompare(b.name, t().locale));
    else if (state.sort === 'progress_desc') list.sort((a, b) => b.progress - a.progress);
    else if (state.sort === 'speed_desc') list.sort((a, b) => (b.dl_speed + b.ul_speed) - (a.dl_speed + a.ul_speed));
    else if (state.sort === 'size_desc') list.sort((a, b) => b.total_size - a.total_size);
    else list.sort((a, b) => b.added_at - a.added_at);
    return list;
  }
  function iconForState(item) {
    if (item.state === 'error') return '<svg viewBox="0 0 20 20" fill="none"><path d="M10 3.5 17 16H3l7-12.5Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M10 8v3.5M10 13.7v.1" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
    if (item.state === 'paused') return '<svg viewBox="0 0 20 20" fill="none"><rect x="5.5" y="4.5" width="3" height="11" rx="1" fill="currentColor"/><rect x="11.5" y="4.5" width="3" height="11" rx="1" fill="currentColor"/></svg>';
    if (item.state === 'seeding' || item.state === 'completed') return '<svg viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="6.5" stroke="currentColor" stroke-width="1.7"/><path d="m7.2 10.2 1.9 1.9 3.8-4.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    return '<svg viewBox="0 0 20 20" fill="none"><path d="M10 3.5v10m0 0-3.5-3.5M10 13.5l3.5-3.5M4 16.5h12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }
  function renderList() {
    const L = t();
    updateCounts();
    const listEl = $('torrentList');
    const emptyEl = $('emptyState');
    const visible = getVisibleTorrents();
    if (state.torrents.length === 0) {
      listEl.innerHTML = ''; emptyEl.classList.remove('hidden'); return;
    }
    emptyEl.classList.add('hidden');
    if (visible.length === 0) {
      listEl.innerHTML = `<div class="empty-sub" style="text-align:center;padding:48px 16px;">${escapeHtml(L.noMatches)}</div>`;
      return;
    }
    listEl.innerHTML = visible.map((item) => {
      const pct = Math.max(0, Math.min(100, (item.progress || 0) * 100));
      const pctStr = pct >= 99.99 ? '100%' : `${pct.toFixed(1)}%`;
      const isPaused = item.state === 'paused';
      const meta = [];
      meta.push(item.total_size > 0 ? `<span>${fmtBytes(item.done_size)} / ${fmtBytes(item.total_size)} (${pctStr})</span>` : `<span>${escapeHtml(L.waitingMeta)}</span>`);
      if (item.state === 'error' && item.error) meta.push(`<span class="err-msg">${escapeHtml(item.error)}</span>`);
      else {
        if (item.dl_speed > 0 || item.state === 'downloading') meta.push(`<span class="dl">↓ ${fmtSpeed(item.dl_speed)}</span>`);
        if (item.ul_speed > 0 || item.state === 'seeding') meta.push(`<span class="ul">↑ ${fmtSpeed(item.ul_speed)}</span>`);
        if (item.state === 'downloading' && item.eta >= 0) meta.push(`<span>${escapeHtml(L.etaLeft(fmtEta(item.eta)))}</span>`);
        meta.push(`<span>${escapeHtml(L.seedsPeers(item.num_seeds, item.num_peers))}</span>`);
      }
      const toggleIcon = isPaused
        ? '<svg viewBox="0 0 20 20" fill="none"><path d="M6.2 4.5 15.5 10l-9.3 5.5v-11Z" fill="currentColor"/></svg>'
        : '<svg viewBox="0 0 20 20" fill="none"><rect x="5.3" y="4.5" width="3.2" height="11" rx="1" fill="currentColor"/><rect x="11.5" y="4.5" width="3.2" height="11" rx="1" fill="currentColor"/></svg>';
      return `
        <article class="torrent-card ${item.id === state.selectedId ? 'selected' : ''}" data-id="${escapeHtml(item.id)}">
          <div class="t-icon ${item.state}">${iconForState(item)}</div>
          <div class="t-main">
            <div class="t-top">
              <div class="t-name" title="${escapeHtml(item.name)}">${escapeHtml(item.name)}</div>
              ${item.category ? `<span class="cat-pill">${escapeHtml(catName(item.category))}</span>` : ''}
              ${(() => {
                const sc = item.scan;
                if (!sc || !sc.verdict || sc.verdict === 'idle') return '';
                const label = sc.verdict === 'clean' ? L.scanClean
                  : sc.verdict === 'warning' ? L.scanWarning
                  : sc.verdict === 'infected' ? (sc.vt_total > 0 ? `${L.scanInfected} ${sc.vt_malicious}/${sc.vt_total}` : L.scanInfected)
                  : sc.verdict === 'scanning' ? L.scanScanning : L.scanError;
                return `<span class="scan-pill ${escapeHtml(sc.verdict)}" title="${escapeHtml(sc.summary || '')}">${escapeHtml(label)}</span>`;
              })()}
              <span class="status-pill ${item.state}">${escapeHtml(L.state[item.state] || item.state)}</span>
            </div>
            <div class="progress-track"><div class="progress-fill ${item.state}" style="width:${pct.toFixed(2)}%"></div></div>
            <div class="t-meta">${meta.join('<span class="sep"></span>')}</div>
          </div>
          <div class="t-actions">
            <button class="act-btn" data-act="toggle" data-id="${escapeHtml(item.id)}" title="${escapeHtml(isPaused ? L.resume : L.pause)}">${toggleIcon}</button>
            <button class="act-btn" data-act="folder" data-id="${escapeHtml(item.id)}" title="${escapeHtml(L.openFolder)}">
              <svg viewBox="0 0 20 20" fill="none"><path d="M3 6.2A1.7 1.7 0 0 1 4.7 4.5h3.5l1.6 1.8h5.5A1.7 1.7 0 0 1 17 8v6.3a1.7 1.7 0 0 1-1.7 1.7H4.7A1.7 1.7 0 0 1 3 14.3V6.2Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>
            </button>
            <button class="act-btn danger" data-act="remove" data-id="${escapeHtml(item.id)}" title="${escapeHtml(L.remove)}">
              <svg viewBox="0 0 20 20" fill="none"><path d="M4.5 6h11M8 6V4.5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1V6m-5.5 0 .7 9.2a1.3 1.3 0 0 0 1.3 1.3h3a1.3 1.3 0 0 0 1.3-1.3L13.5 6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button>
          </div>
        </article>`;
    }).join('');
  }

  // ---- Inspector ----
  function renderPiecesBar(pieces) {
    if (!pieces || !pieces.length) return '';
    const segs = []; let cur = pieces[0] ? 1 : 0; let count = 1;
    for (let i = 1; i < pieces.length; i++) {
      const v = pieces[i] ? 1 : 0;
      if (v === cur) count++; else { segs.push([cur, count]); cur = v; count = 1; }
    }
    segs.push([cur, count]);
    return `<div class="piece-bar" title="${escapeHtml(t().piecesTitle)}">${segs.map(([v, c]) => `<span class="piece-seg ${v ? '' : 'empty'}" style="flex:${c}"></span>`).join('')}</div>`;
  }

  function renderInspector() {
    const L = t(); const insp = $('inspector');
    if (!state.selectedId) { insp.classList.add('hidden'); return; }
    const item = state.torrents.find((x) => x.id === state.selectedId);
    if (!item) { state.selectedId = null; insp.classList.add('hidden'); return; }
    insp.classList.remove('hidden');
    $('inspectorTitle').textContent = item.name;
    const d = state.details && state.details.id === item.id ? state.details : null;
    $('inspectorFilesCount').textContent = d ? d.files.length : (item.num_files || 0);
    const isPaused = item.state === 'paused';
    const piecesKey = d && d.pieces ? d.pieces.join('') : '';
    const ovSig = [state.lang, item.id, item.done_size, item.total_size, item.total_uploaded, item.ratio, item.num_seeds, item.num_peers, item.save_path, isPaused, item.sequential, item.dl_limit_kbps, item.ul_limit_kbps, item.ratio_limit, piecesKey].join('|');
    if (ovSig !== state.lastInspectorOverviewSig) {
      state.lastInspectorOverviewSig = ovSig;
      $('tab-overview').innerHTML = `
        <div class="overview-grid">
          <div class="kv"><div class="kv-label">${escapeHtml(L.ovDownloaded)}</div><div class="kv-val">${fmtBytes(item.done_size)} / ${fmtBytes(item.total_size)}</div></div>
          <div class="kv"><div class="kv-label">${escapeHtml(L.ovUploaded)}</div><div class="kv-val">${fmtBytes(item.total_uploaded)} · ${(item.ratio || 0).toFixed(2)}</div></div>
          <div class="kv"><div class="kv-label">${escapeHtml(L.ovSeedsPeers)}</div><div class="kv-val">${item.num_seeds} (${item.total_seeds}) / ${item.num_peers} (${item.total_peers})</div></div>
          <div class="kv"><div class="kv-label">${escapeHtml(L.ovAdded)}</div><div class="kv-val">${fmtDate(item.added_at)}</div></div>
          <div class="kv span-2 kv-clickable" data-action="open-folder"><div class="kv-label">${escapeHtml(L.ovSavePath)}</div><div class="kv-val">${escapeHtml(item.save_path)}</div></div>
          <div class="kv span-2 kv-clickable" data-action="copy-hash" data-hash="${escapeHtml(item.id)}"><div class="kv-label">${escapeHtml(L.ovHash)}</div><div class="kv-val" style="font-family:var(--mono);font-size:11.5px;">${escapeHtml(item.id)}</div></div>
        </div>
        ${d && d.pieces ? renderPiecesBar(d.pieces) : ''}
        <div class="overview-actions">
          <button class="btn btn-secondary btn-sm" data-action="toggle-sel">${escapeHtml(isPaused ? L.resume : L.pause)}</button>
          <button class="btn btn-secondary btn-sm" data-action="open-folder">${escapeHtml(L.openFolder)}</button>
          <button class="btn btn-secondary btn-sm" data-action="move-storage">${escapeHtml(L.moveStorage)}</button>
          <button class="btn btn-secondary btn-sm" data-action="limits">${escapeHtml(L.limits)}</button>
          <button class="btn btn-secondary btn-sm" data-action="scan-now">${escapeHtml(L.scanNow)}</button>
          <button class="btn btn-secondary btn-sm" data-action="recheck">${escapeHtml(L.recheck)}</button>
          <button class="btn btn-secondary btn-sm" data-action="seq">${escapeHtml(item.sequential ? L.seqOn : L.seqOff)}</button>
        </div>`;
    }

    if (!d) return;
    const dSig = JSON.stringify([state.lang, d.id, d.files, d.trackers, d.peers, d.scan]);
    if (dSig === state.lastInspectorDetailsSig) return;
    state.lastInspectorDetailsSig = dSig;

    // Files tab as collapsible folder tree
    if (!d.files.length) {
      $('tab-files').innerHTML = `<div class="empty-sub">${escapeHtml(L.noMetaYet)}</div>`;
    } else {
      $('tab-files').innerHTML = `
        <div class="files-toolbar">
          <span style="font-size:11.5px;color:var(--text-3)">${escapeHtml(L.filesHint)}</span>
          <div style="display:flex;gap:8px;">
            <button class="btn-link" data-action="files-all">${escapeHtml(L.selectAllFull)}</button>
            <button class="btn-link" data-action="files-none">${escapeHtml(L.selectNoneFull)}</button>
          </div>
        </div>
        <div id="inspFilesTree"></div>`;
      window.RTFeatures.renderTreeInto($('inspFilesTree'), d.files, {
        collapsedSet: state.collapsedInspDirs,
        showProgress: true,
        isChecked: (idx) => (d.files.find((x) => x.index === idx)?.priority || 0) > 0,
        onToggleFiles: async (indices, checked) => {
          const prioMap = {};
          indices.forEach((idx) => { prioMap[idx] = checked ? 4 : 0; });
          await api()?.set_file_priorities(state.selectedId, prioMap);
          pollDetails();
        },
        fmtBytes, escapeHtml,
      });
    }

    // Trackers tab with Add / Remove / Reannounce / Copy
    $('tab-trackers').innerHTML = `
      <div class="trackers-bar">
        <input id="newTrackerInput" type="text" placeholder="${escapeHtml(L.addTrackerPlaceholder)}" />
        <button class="btn btn-primary btn-sm" data-action="add-tracker">${escapeHtml(L.addTrackerBtn)}</button>
        <button class="btn btn-secondary btn-sm" data-action="reannounce">${escapeHtml(L.reannounce)}</button>
      </div>
      ${d.trackers.length ? `
        <table class="data-table">
          <thead><tr><th>${escapeHtml(L.colTracker)}</th><th>${escapeHtml(L.colStatus)}</th><th>${escapeHtml(L.colTier)}</th><th style="width:90px"></th></tr></thead>
          <tbody>
            ${d.trackers.map((tr) => `
              <tr>
                <td class="file-name-cell" title="${escapeHtml(tr.url)}">${escapeHtml(tr.url)}</td>
                <td>${escapeHtml(tr.message || (tr.verified ? L.trackerOk : L.trackerConn))}</td>
                <td>${tr.tier}</td>
                <td style="text-align:right;white-space:nowrap;">
                  <button class="btn-link" data-copy-url="${escapeHtml(tr.url)}">${escapeHtml(L.copy)}</button>
                  <button class="icon-btn-tiny" style="display:inline-grid" data-del-tracker="${escapeHtml(tr.url)}" title="${escapeHtml(L.remove)}">✕</button>
                </td>
              </tr>`).join('')}
          </tbody>
        </table>` : `<div class="empty-sub">${escapeHtml(L.noTrackers)}</div>`}`;

    // Peers tab
    $('tab-peers').innerHTML = d.peers.length ? `
      <table class="data-table">
        <thead><tr><th>IP</th><th>${escapeHtml(L.colClient)}</th><th>${escapeHtml(L.colProgress)}</th><th>${escapeHtml(L.colDl)}</th><th>${escapeHtml(L.colUl)}</th></tr></thead>
        <tbody>${d.peers.map((p) => `<tr><td style="font-family:var(--mono);font-size:11.5px;">${escapeHtml(p.ip)}</td><td>${escapeHtml(p.client || '—')}</td><td>${(p.progress * 100).toFixed(0)}%</td><td style="color:var(--accent)">${fmtSpeed(p.dl_speed)}</td><td style="color:var(--blue)">${fmtSpeed(p.ul_speed)}</td></tr>`).join('')}</tbody>
      </table>` : `<div class="empty-sub">${escapeHtml(L.noPeers)}</div>`;

    // Security tab
    const sc = d.scan;
    if (!sc) {
      $('tab-security').innerHTML = `
        <div class="sec-summary">
          <div>
            <div class="sec-summary-title">${escapeHtml(L.scanNone)}</div>
            <div class="sec-summary-sub">${escapeHtml(L.scanNoneSub)}</div>
          </div>
          <button class="btn btn-primary btn-sm" data-action="scan-now">${escapeHtml(L.scanBtn)}</button>
        </div>`;
    } else {
      const vtTitle = sc.vt_total > 0 ? `${sc.vt_malicious}/${sc.vt_total} malicious` : escapeHtml(sc.vt_status || '—');
      const detTags = (sc.vt_detections || []).map((x) => `<span class="sec-tag bad">${escapeHtml(x)}</span>`).join('');
      const sbTags = (sc.vt_sandbox || []).map((x) => `<span class="sec-tag">${escapeHtml(x)}</span>`).join('');
      const spoofTags = (sc.spoofed_files || []).map((x) => `<span class="sec-tag bad">${escapeHtml(x)}</span>`).join('');
      const riskyTags = (sc.risky_files || []).slice(0, 12).map((x) => `<span class="sec-tag">${escapeHtml(x)}</span>`).join('');
      $('tab-security').innerHTML = `
        <div class="sec-summary ${escapeHtml(sc.verdict || '')}">
          <div>
            <div class="sec-summary-title">${escapeHtml(sc.verdict === 'clean' ? L.scanClean : sc.verdict === 'warning' ? L.scanWarning : sc.verdict === 'infected' ? L.scanInfected : sc.verdict === 'scanning' ? L.scanScanning : L.scanError)}</div>
            <div class="sec-summary-sub">${escapeHtml(sc.summary || '')}</div>
          </div>
          <div style="display:flex;gap:8px;flex-shrink:0;">
            ${sc.vt_url ? `<button class="btn btn-secondary btn-sm" data-action="open-vt" data-url="${escapeHtml(sc.vt_url)}">${escapeHtml(L.openVtReport)}</button>` : ''}
            <button class="btn btn-primary btn-sm" data-action="scan-now">${escapeHtml(L.scanBtn)}</button>
          </div>
        </div>
        <div class="sec-grid">
          <div class="sec-card">
            <div class="sec-card-title">${escapeHtml(L.defLabel)}</div>
            <div class="sec-card-val">${escapeHtml(sc.defender_status || '—')}</div>
            <div class="sec-card-detail">${escapeHtml(sc.defender_detail || '')}</div>
          </div>
          <div class="sec-card">
            <div class="sec-card-title">${escapeHtml(L.vtLabel)}</div>
            <div class="sec-card-val">${vtTitle}</div>
            <div class="sec-card-detail">${escapeHtml(sc.vt_detail || '')}</div>
            ${detTags || sbTags ? `<div class="sec-tags">${detTags}${sbTags}</div>` : ''}
          </div>
          <div class="sec-card">
            <div class="sec-card-title">${escapeHtml(L.sigLabel)}</div>
            <div class="sec-card-val">${escapeHtml(sc.signature_status || 'n/a')}</div>
            <div class="sec-card-detail">${escapeHtml(sc.signature_signer || (sc.sha256 ? `SHA-256: ${sc.sha256.slice(0, 24)}…` : ''))}</div>
          </div>
          <div class="sec-card">
            <div class="sec-card-title">${escapeHtml(L.staticLabel)}</div>
            <div class="sec-card-detail">${spoofTags ? '' : escapeHtml(L.noSpoof)}</div>
            ${spoofTags || riskyTags ? `<div class="sec-tags">${spoofTags}${riskyTags}</div>` : ''}
          </div>
        </div>`;
    }
  }

  // ---- Polling ----
  async function poll() {
    const a = api(); if (!a) return;
    try {
      const snap = await a.get_snapshot();
      if (!snap) return;
      const L = t();
      for (const item of snap.torrents) {
        const prev = state.prevStates.get(item.id);
        if (prev && !['completed', 'seeding'].includes(prev) && ['completed', 'seeding'].includes(item.state) && item.progress >= 0.9999) {
          toast(prev === 'checking' && (item.all_time_download || 0) === 0 ? L.tVerifiedExisting(item.name) : L.tCompleted(item.name));
        }
        state.prevStates.set(item.id, item.state);
      }
      state.torrents = snap.torrents;
      if (snap.categories) state.categories = snap.categories;
      state.stats = snap.stats;

      $('globalDlSpeed').textContent = fmtSpeed(snap.stats.dl_speed);
      $('globalUlSpeed').textContent = fmtSpeed(snap.stats.ul_speed);
      $('dhtStatus').textContent = snap.stats.dht_enabled ? L.dhtNodes(snap.stats.dht_nodes) : L.dhtOff;
      $('diskFree').textContent = L.freeDisk(fmtBytes(snap.stats.disk_free));

      const turtleOn = !!snap.stats.turtle_enabled;
      $('btnTurtle').classList.toggle('active', turtleOn);
      const hasLim = snap.stats.dl_limit > 0 || snap.stats.ul_limit > 0;
      $('limitBadge').classList.toggle('hidden', !hasLim && !turtleOn);
      $('limitBadge').textContent = turtleOn ? L.turtleBadge : L.limitBadge;

      state.dlHistory.push(snap.stats.dl_speed || 0); state.dlHistory.shift();
      state.ulHistory.push(snap.stats.ul_speed || 0); state.ulHistory.shift();
      drawSpeedChart();
      renderList();
      if (state.selectedId) renderInspector();
    } catch {}
  }

  async function pollDetails() {
    const a = api(); if (!a || !state.selectedId) return;
    try {
      const d = await a.get_torrent_details(state.selectedId);
      if (d && d.id === state.selectedId) { state.details = d; renderInspector(); }
    } catch {}
  }

  // ---- Power Banner ----
  function showPowerBanner(pstate) {
    clearInterval(state.powerTickTimer);
    if (!pstate || pstate.action === 'none' || !pstate.deadline) {
      $('powerBanner').classList.add('hidden'); return;
    }
    const tick = () => {
      const left = Math.max(0, Math.round(pstate.deadline - Date.now() / 1000));
      $('powerBannerText').textContent = t().powerBannerText(pstate.action, left);
      $('powerBanner').classList.remove('hidden');
      if (left <= 0) clearInterval(state.powerTickTimer);
    };
    tick();
    state.powerTickTimer = setInterval(tick, 1000);
  }
  window.__ringTorrentPowerEvent = showPowerBanner;

  async function safeOpenTorrent(item) {
    const sc = item.scan;
    const warnFlag = state.settings?.scan_warn_before_open !== false;
    if (sc && (sc.verdict === 'infected' || (warnFlag && sc.verdict === 'warning'))) {
      state.secWarnId = item.id;
      $('secWarnName').textContent = item.name;
      $('secWarnDetail').textContent = sc.summary || '';
      openModal('secWarnModal');
      return;
    }
    const r = await api()?.open_target(item.id);
    if (r?.error) toast(r.error, 'error');
  }

  // ---- Context Menu ----
  function openTorrentContextMenu(e, item) {
    e.preventDefault(); e.stopPropagation();
    state.selectedId = item.id; state.details = null;
    state.lastInspectorOverviewSig = ''; state.lastInspectorDetailsSig = '';
    renderList(); renderInspector(); pollDetails();
    const L = t();
    const isPaused = item.state === 'paused';
    const catChildren = [{ label: L.noCategory, active: !item.category, onClick: async () => { await api()?.set_torrent_category(item.id, ''); poll(); } }]
      .concat(state.categories.map((c) => ({ label: c.name, active: item.category === c.id, onClick: async () => { await api()?.set_torrent_category(item.id, c.id); poll(); } })));
    window.RTFeatures.showContextMenu($('ctxMenu'), e.clientX, e.clientY, [
      { label: isPaused ? L.resume : L.pause, hint: 'Space', onClick: async () => { await api()?.toggle_pause(item.id); poll(); } },
      { label: L.open, onClick: () => safeOpenTorrent(item) },
      { label: L.openFolder, onClick: async () => { const r = await api()?.open_folder(item.id); if (r?.error) toast(r.error, 'error'); } },
      { sep: true },
      { label: L.scanNow, onClick: async () => { const r = await api()?.scan_torrent(item.id); if (r?.error) toast(r.error, 'error'); else { toast(L.tScanStarted); poll(); pollDetails(); } } },
      { label: L.categoryMenu, children: catChildren },
      { label: L.moveStorage, onClick: async () => { const dir = await api()?.pick_folder(item.save_path); if (dir) { const r = await api()?.move_storage(item.id, dir); if (r?.error) toast(r.error, 'error'); else toast(L.tMoved); poll(); } } },
      { label: L.limits, onClick: () => openLimitsModal(item) },
      { sep: true },
      { label: L.copyMagnet, onClick: async () => { const u = await api()?.get_magnet_uri(item.id); if (!u) return toast(L.tNoMagnet, 'warn'); try { await navigator.clipboard.writeText(u); toast(L.tCopied); } catch { toast(L.tCopyFail, 'warn'); } } },
      { label: L.copyHash, onClick: async () => { try { await navigator.clipboard.writeText(item.id); toast(L.tCopied); } catch { toast(L.tCopyFail, 'warn'); } } },
      { label: L.reannounce, onClick: async () => { await api()?.force_reannounce(item.id); toast(L.tReannounce); } },
      { label: L.recheck, onClick: async () => { await api()?.recheck_torrent(item.id); toast(L.tRecheck); } },
      { label: item.sequential ? L.seqOn : L.seqOff, onClick: async () => { await api()?.set_sequential(item.id, !item.sequential); poll(); } },
      { sep: true },
      { label: L.remove, danger: true, hint: 'Del', onClick: () => { state.removeId = item.id; $('removeName').textContent = item.name; $('removeDeleteFiles').checked = false; openModal('removeModal'); } },
    ], escapeHtml);
  }

  // ---- Modals: Limits, Add, Magnet, Create ----
  function openLimitsModal(item) {
    state.limitsId = item.id;
    $('limitsName').textContent = item.name;
    $('limDl').value = item.dl_limit_kbps || 0;
    $('limUl').value = item.ul_limit_kbps || 0;
    $('limRatio').value = item.ratio_limit || 0;
    $('limSeedMin').value = item.seed_time_min || 0;
    openModal('limitsModal');
  }

  function renderAddFiles() {
    if (!state.pendingAdd) return;
    const files = state.pendingAdd.info.files || [];
    const sel = files.filter((f) => f._checked);
    $('addSelectedSummary').textContent = t().filesSelected(sel.length, files.length, fmtBytes(sel.reduce((a, f) => a + f.size, 0)));
    window.RTFeatures.renderTreeInto($('addFilesList'), files, {
      collapsedSet: state.collapsedAddDirs,
      query: $('addFileSearch').value,
      isChecked: (idx) => !!files.find((x) => x.index === idx)?._checked,
      onToggleFiles: (indices, checked) => {
        const s = new Set(indices);
        files.forEach((f) => { if (s.has(f.index)) f._checked = checked; });
        renderAddFiles();
      },
      fmtBytes, escapeHtml,
    });
  }

  async function updateAddDiskHint(path) {
    const free = await api()?.get_free_space(path);
    $('addDiskHint').textContent = (free >= 0) ? t().diskFreeHint(fmtBytes(free)) : '';
  }

  function showAddModal(payload) {
    const info = payload.info;
    info.files.forEach((f) => { f._checked = true; });
    if (payload.categories) state.categories = payload.categories;
    state.pendingAdd = payload;
    state.collapsedAddDirs.clear();
    $('addTorrentName').textContent = info.name;
    $('addMetaSub').textContent = t().addMetaSub(info.files.length, fmtBytes(info.total_size), info.info_hash.slice(0, 12));
    $('addSavePath').value = payload.default_save_path || '';
    setSelectValue('addCatWrap', '');
    $('addFileSearch').value = '';
    $('addStartNow').checked = true;
    $('addSequential').checked = false;
    renderAddFiles();
    updateAddDiskHint($('addSavePath').value);
    openModal('addModal');
  }

  async function openTorrentDialog() {
    const res = await api()?.pick_and_inspect_torrent();
    if (!res) return;
    if (res.error) return toast(res.error, 'error');
    showAddModal(res);
  }

  async function handleDroppedFile(file) {
    if (!file.name.toLowerCase().endsWith('.torrent')) return toast(t().tOnlyTorrent, 'warn');
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      let bin = '';
      for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
      const res = await api()?.inspect_torrent_bytes(file.name, btoa(bin));
      if (res.error) return toast(res.error, 'error');
      showAddModal(res);
    } catch (err) { toast(t().tReadFail(err), 'error'); }
  }

  async function openMagnetModal(prefill = '') {
    const s = await api()?.get_settings();
    $('magnetSavePath').value = s?.save_path || '';
    let value = prefill;
    if (!value) {
      try { const clip = (await navigator.clipboard.readText() || '').trim(); if (clip.toLowerCase().startsWith('magnet:?')) value = clip; } catch {}
    }
    $('magnetInput').value = value;
    setSelectValue('magnetCatWrap', '');
    $('magnetStartNow').checked = true; $('magnetSequential').checked = false;
    openModal('magnetModal');
    setTimeout(() => $('magnetInput').focus(), 40);
  }

  function openCreateModal() {
    $('createSourcePath').value = ''; $('createOutPath').value = '';
    $('createTrackers').value = 'udp://tracker.opentrackr.org:1337/announce\nudp://open.stealth.si:80/announce';
    $('createComment').value = ''; $('createPrivate').checked = false; $('createSeedNow').checked = true;
    setSelectValue('pieceSizeWrap', '0');
    $('createProgressWrap').classList.add('hidden'); $('createStatusText').textContent = '';
    openModal('createModal');
  }

  // ---- Updates ----
  function resetUpdateButtons() {
    $('btnDownloadUpdate').classList.add('hidden'); $('btnApplyUpdate').classList.add('hidden');
    $('updateProgressWrap').classList.add('hidden'); $('updateNotes').classList.add('hidden');
  }
  function updateBannerVisibility() {
    const show = state.availableUpdate && state.bannerDismissedVersion !== state.availableUpdate.latest_version;
    if (show) $('updateBannerText').textContent = t().bannerUpdateText(state.availableUpdate.latest_version);
    $('updateBanner').classList.toggle('hidden', !show);
    $('settingsNavUpdateDot').classList.toggle('hidden', !state.availableUpdate);
    $('updateDot').classList.toggle('hidden', !state.availableUpdate);
  }
  async function checkUpdates({ silent = false, sourceOverride = '' } = {}) {
    const a = api(); if (!a) return;
    const L = t();
    const src = sourceOverride !== '' ? sourceOverride : ($('setUpdateUrl')?.value || '').trim();
    if (!silent) { resetUpdateButtons(); $('updateStatusText').textContent = L.updateChecking; $('btnCheckUpdates').disabled = true; }
    try {
      const res = await a.check_for_updates(src);
      if (res.status === 'unconfigured') { if (!silent) $('updateStatusText').textContent = L.updateUnconfigured; }
      else if (res.status === 'up_to_date') {
        state.availableUpdate = null; updateBannerVisibility();
        if (!silent) $('updateStatusText').textContent = L.updateUpToDate(res.current_version || state.appVersion);
      } else if (res.status === 'available') {
        state.availableUpdate = res; updateBannerVisibility();
        if (silent) {
          if (state.lastToastedVersion !== res.latest_version) {
            state.lastToastedVersion = res.latest_version;
            toast(L.tUpdateToast(res.latest_version), 'info', { duration: 6500, onClick: () => openSettingsView('updates') });
            a.notify_native('RingTorrent', L.bannerUpdateText(res.latest_version));
          }
        } else {
          $('updateStatusText').textContent = res.download_url ? L.updateAvailable(res.latest_version) : L.updateAvailableNoExe(res.latest_version);
          if (res.download_url) $('btnDownloadUpdate').classList.remove('hidden');
          if (res.notes) { $('updateNotes').textContent = res.notes; $('updateNotes').classList.remove('hidden'); }
        }
      } else if (res.status === 'error' && !silent) {
        $('updateStatusText').textContent = res.error === 'invalid_url' ? L.updateInvalidUrl : L.updateError(res.error || 'error');
      }
    } catch (err) { if (!silent) $('updateStatusText').textContent = L.updateError(String(err)); }
    finally { if (!silent) $('btnCheckUpdates').disabled = false; }
  }

  // ---- Settings View ----
  function setSettingsSection(sec) {
    state.settingsSection = sec;
    document.querySelectorAll('#settingsNav .snav-item').forEach((b) => b.classList.toggle('active', b.dataset.sec === sec));
    document.querySelectorAll('.s-section').forEach((p) => p.classList.toggle('active', p.dataset.secPane === sec));
  }
  function setSettingsDirty(dirty) {
    state.settingsDirty = !!dirty;
    $('unsavedPill').classList.toggle('hidden', !dirty);
    $('btnRevertSettings').classList.toggle('hidden', !dirty);
  }
  function populateSettingsFields(s) {
    setSelectValue('langSelectWrap', s.language === 'ru' ? 'ru' : 'en');
    setSelectValue('themeSelectWrap', ['light', 'dark'].includes(s.theme) ? s.theme : 'auto');
    setSelectValue('encSelectWrap', s.encryption || 'enabled');
    setSelectValue('powerSelectWrap', s.after_complete_action || 'none');
    applyAccent(s.accent || 'emerald');
    $('setSavePath').value = s.save_path || '';
    $('setDlLimit').value = s.dl_limit_kbps || 0;
    $('setUlLimit').value = s.ul_limit_kbps || 0;
    $('setTurtleDl').value = s.turtle_dl_kbps ?? 500;
    $('setTurtleUl').value = s.turtle_ul_kbps ?? 100;
    $('setMaxActive').value = s.max_active_downloads || 5;
    $('setMaxConns').value = s.max_connections || 200;
    $('setDefaultRatio').value = s.default_ratio_limit || 0;
    $('setDefaultSeedMin').value = s.default_seed_time_min || 0;
    $('setStopOnComplete').checked = !!s.stop_on_complete;
    $('setWatchEnabled').checked = !!s.watch_folder_enabled;
    $('setWatchFolder').value = s.watch_folder || '';
    $('setPort').value = s.listen_port || 0;
    $('setDht').checked = !!s.enable_dht; $('setPex').checked = !!s.enable_pex; $('setLsd').checked = !!s.enable_lsd;
    $('setMinTray').checked = !!s.minimize_to_tray; $('setCloseTray').checked = !!s.close_to_tray;
    $('setAutostart').checked = !!s.start_with_windows; $('setNativeNotify').checked = s.native_notifications !== false;
    $('setAutoScan').checked = s.auto_scan_on_complete !== false;
    $('setScanDefender').checked = s.scan_defender !== false;
    $('setScanVtEnabled').checked = !!s.scan_vt_enabled;
    $('setVtKey').value = s.scan_vt_api_key || '';
    $('setScanVtUpload').checked = !!s.scan_vt_upload;
    $('setScanWarnOpen').checked = s.scan_warn_before_open !== false;
    $('vtKeyStatus').textContent = '';
    $('setAutoUpdate').checked = s.auto_check_updates !== false; $('setUpdateUrl').value = s.update_url || '';
    state.draftCategories = (s.categories || []).map((c) => ({ ...c }));
    renderSettingsCategories();
    setSettingsDirty(false);
  }
  function showTorrentsView() {
    state.view = 'torrents';
    $('settingsView').classList.add('hidden');
    $('torrentsView').classList.remove('hidden');
    $('btnSettings').classList.remove('active');
    document.querySelectorAll('#filterNav .nav-item').forEach((n) => n.classList.toggle('active', !state.categoryFilter && n.dataset.filter === state.filter));
    renderCategoriesNav();
    if (state.settingsDirty && state.settings) {
      applyLanguage(state.settings.language || 'en');
      applyTheme(state.settings.theme || 'auto');
      applyAccent(state.settings.accent || 'emerald');
      setSettingsDirty(false);
    }
  }
  async function openSettingsView(section = null) {
    const a = api(); if (!a) return;
    const [s, ws] = await Promise.all([a.get_settings(), a.get_windows_status()]);
    state.settings = s; state.categories = s.categories || [];
    state.isAssociated = !!ws?.torrent; state.isMagnetAssociated = !!ws?.magnet;
    populateSettingsFields(s);
    applyLanguage(s.language || 'en');
    applyTheme(s.theme || 'auto');
    resetUpdateButtons();
    if (state.availableUpdate) {
      const L = t();
      $('updateStatusText').textContent = state.availableUpdate.download_url ? L.updateAvailable(state.availableUpdate.latest_version) : L.updateAvailableNoExe(state.availableUpdate.latest_version);
      if (state.availableUpdate.download_url) $('btnDownloadUpdate').classList.remove('hidden');
      if (state.availableUpdate.notes) { $('updateNotes').textContent = state.availableUpdate.notes; $('updateNotes').classList.remove('hidden'); }
    } else $('updateStatusText').textContent = t().updateIdle;
    state.view = 'settings';
    document.querySelectorAll('#filterNav .nav-item').forEach((n) => n.classList.remove('active'));
    $('btnSettings').classList.add('active');
    $('torrentsView').classList.add('hidden');
    $('settingsView').classList.remove('hidden');
    setSettingsSection(section || state.settingsSection || 'general');
  }

  window.__ringTorrentOpenPayload = (p) => {
    if (!p) return;
    if (p.type === 'torrent') showAddModal(p);
    else if (p.type === 'magnet') openMagnetModal(p.uri || '');
    else if (p.error) toast(p.error, 'error');
  };

  function wireEvents() {
    window.RTFeatures.initInspectorResizer($('inspector'), $('inspectorResizer'));

    // Window controls
    $('winMin').addEventListener('click', () => api()?.win_minimize());
    $('winMax').addEventListener('click', async () => { const r = await api()?.win_toggle_maximize(); if (r) updateMaximizeIcon(r.maximized); });
    $('winClose').addEventListener('click', () => api()?.win_close());
    $('titlebarDrag').addEventListener('dblclick', async () => { const r = await api()?.win_toggle_maximize(); if (r) updateMaximizeIcon(r.maximized); });

    // Custom selects
    mountSelect('sortSelectWrap', () => {
      const L = t();
      return [{ value: 'added_desc', label: L.sortNewest }, { value: 'name_asc', label: L.sortName }, { value: 'progress_desc', label: L.sortProgress }, { value: 'speed_desc', label: L.sortSpeed }, { value: 'size_desc', label: L.sortSize }];
    }, (val) => { state.sort = val; renderList(); });
    mountSelect('langSelectWrap', () => [{ value: 'en', label: 'English' }, { value: 'ru', label: 'Русский' }], (v) => { setSettingsDirty(true); applyLanguage(v); });
    mountSelect('themeSelectWrap', () => { const L = t(); return [{ value: 'auto', label: L.themeAuto }, { value: 'dark', label: L.themeDark }, { value: 'light', label: L.themeLight }]; }, (v) => { setSettingsDirty(true); applyTheme(v); });
    mountSelect('encSelectWrap', () => { const L = t(); return [{ value: 'enabled', label: L.encEnabled }, { value: 'forced', label: L.encForced }, { value: 'disabled', label: L.encDisabled }]; }, () => setSettingsDirty(true));
    mountSelect('powerSelectWrap', () => { const L = t(); return [{ value: 'none', label: L.powerNone }, { value: 'notify', label: L.powerNotify }, { value: 'sleep', label: L.powerSleep }, { value: 'shutdown', label: L.powerShutdown }]; }, () => setSettingsDirty(true));
    mountSelect('addCatWrap', catOptionsForSelect, (cid) => {
      const c = state.categories.find((x) => x.id === cid);
      if (c && c.save_path) { $('addSavePath').value = c.save_path; updateAddDiskHint(c.save_path); }
    });
    mountSelect('magnetCatWrap', catOptionsForSelect, (cid) => {
      const c = state.categories.find((x) => x.id === cid);
      if (c && c.save_path) $('magnetSavePath').value = c.save_path;
    });
    mountSelect('pieceSizeWrap', () => [
      { value: '0', label: t().pieceAuto }, { value: '64', label: '64 KB' }, { value: '256', label: '256 KB' },
      { value: '1024', label: '1 MB' }, { value: '4096', label: '4 MB' }, { value: '16384', label: '16 MB' },
    ], () => {});

    document.addEventListener('click', () => { closeAllSelects(); $('ctxMenu').classList.add('hidden'); });

    // Accent swatches
    $('accentSwatches').addEventListener('click', (e) => {
      const b = e.target.closest('.swatch');
      if (!b) return;
      applyAccent(b.dataset.accent); setSettingsDirty(true);
    });

    // Primary actions
    $('btnAddTorrent').addEventListener('click', openTorrentDialog);
    $('btnEmptyOpen').addEventListener('click', openTorrentDialog);
    $('btnAddMagnet').addEventListener('click', () => openMagnetModal());
    $('btnEmptyMagnet').addEventListener('click', () => openMagnetModal());
    $('btnCreateTorrent').addEventListener('click', openCreateModal);
    $('btnTurtle').addEventListener('click', async () => {
      const r = await api()?.toggle_turtle();
      if (r) { toast(r.turtle_enabled ? t().tTurtleOn : t().tTurtleOff); poll(); }
    });
    $('btnCancelPower').addEventListener('click', async () => {
      await api()?.cancel_power_action(); showPowerBanner({ action: 'none', deadline: 0 }); toast(t().tPowerCancelled);
    });
    $('btnManageCatsSide').addEventListener('click', () => openSettingsView('categories'));
    $('btnSettings').addEventListener('click', () => (state.view === 'settings' ? showTorrentsView() : openSettingsView()));
    $('btnSettingsBack').addEventListener('click', showTorrentsView);
    $('settingsNav').addEventListener('click', (e) => { const b = e.target.closest('.snav-item'); if (b) setSettingsSection(b.dataset.sec); });
    $('btnRevertSettings').addEventListener('click', () => { if (state.settings) { populateSettingsFields(state.settings); applyLanguage(state.settings.language || 'en'); applyTheme(state.settings.theme || 'auto'); } });
    $('settingsContent').addEventListener('input', () => setSettingsDirty(true));
    $('settingsContent').addEventListener('change', () => setSettingsDirty(true));

    // Categories editor
    $('btnNewCatBrowse').addEventListener('click', async () => { const d = await api()?.pick_folder(''); if (d) $('newCatPath').value = d; });
    $('btnAddCat').addEventListener('click', () => {
      const name = $('newCatName').value.trim();
      if (!name) return toast(t().tCatNoName, 'warn');
      const id = name.toLowerCase().replace(/[^a-z0-9а-яё]+/gi, '') || `cat${Date.now().toString(36)}`;
      state.draftCategories.push({ id, name, save_path: $('newCatPath').value.trim() });
      $('newCatName').value = ''; $('newCatPath').value = '';
      renderSettingsCategories(); setSettingsDirty(true);
    });
    $('settingsCatsList').addEventListener('click', (e) => {
      const b = e.target.closest('[data-del-cat]');
      if (!b) return;
      state.draftCategories.splice(Number(b.dataset.delCat), 1);
      renderSettingsCategories(); setSettingsDirty(true);
    });

    // Update banner
    $('btnBannerOpenUpdate').addEventListener('click', () => openSettingsView('updates'));
    $('btnBannerDismiss').addEventListener('click', () => { if (state.availableUpdate) state.bannerDismissedVersion = state.availableUpdate.latest_version; updateBannerVisibility(); });

    // Filters & categories
    $('filterNav').addEventListener('click', (e) => {
      const catBtn = e.target.closest('[data-cat]');
      if (catBtn) {
        state.categoryFilter = catBtn.dataset.cat;
        if (state.view === 'settings') showTorrentsView();
        document.querySelectorAll('#filterNav .nav-item').forEach((n) => n.classList.remove('active'));
        renderCategoriesNav(); renderList(); return;
      }
      const btn = e.target.closest('[data-filter]');
      if (!btn) return;
      state.categoryFilter = ''; state.filter = btn.dataset.filter;
      if (state.view === 'settings') showTorrentsView();
      else { document.querySelectorAll('#filterNav .nav-item').forEach((n) => n.classList.remove('active')); btn.classList.add('active'); renderCategoriesNav(); }
      renderList();
    });

    // Search & global buttons
    $('searchInput').addEventListener('input', (e) => { state.search = e.target.value; $('searchClear').classList.toggle('hidden', !state.search); renderList(); });
    $('searchClear').addEventListener('click', () => { $('searchInput').value = ''; state.search = ''; $('searchClear').classList.add('hidden'); renderList(); });
    $('btnResumeAll').addEventListener('click', async () => { await api()?.resume_all(); toast(t().tResumedAll); poll(); });
    $('btnPauseAll').addEventListener('click', async () => { await api()?.pause_all(); toast(t().tPausedAll); poll(); });

    // Torrent list clicks & right-click context menu
    $('torrentList').addEventListener('click', async (e) => {
      const actBtn = e.target.closest('[data-act]');
      if (actBtn) {
        e.stopPropagation();
        const id = actBtn.dataset.id;
        if (actBtn.dataset.act === 'toggle') { await api()?.toggle_pause(id); poll(); }
        else if (actBtn.dataset.act === 'folder') { const r = await api()?.open_folder(id); if (r?.error) toast(r.error, 'error'); }
        else if (actBtn.dataset.act === 'remove') {
          const item = state.torrents.find((x) => x.id === id); if (!item) return;
          state.removeId = id; $('removeName').textContent = item.name; $('removeDeleteFiles').checked = false; openModal('removeModal');
        }
        return;
      }
      const card = e.target.closest('.torrent-card');
      if (card) {
        state.selectedId = card.dataset.id; state.details = null;
        state.lastInspectorOverviewSig = ''; state.lastInspectorDetailsSig = '';
        renderList(); renderInspector(); pollDetails();
      }
    });
    $('torrentList').addEventListener('contextmenu', (e) => {
      const card = e.target.closest('.torrent-card');
      if (!card) return;
      const item = state.torrents.find((x) => x.id === card.dataset.id);
      if (item) openTorrentContextMenu(e, item);
    });

    // Inspector tabs & actions
    document.querySelector('.inspector-tabs').addEventListener('click', (e) => {
      const b = e.target.closest('.tab-btn'); if (!b) return;
      state.activeTab = b.dataset.tab;
      document.querySelectorAll('.tab-btn').forEach((x) => x.classList.toggle('active', x === b));
      document.querySelectorAll('.tab-pane').forEach((p) => p.classList.toggle('active', p.id === `tab-${state.activeTab}`));
    });
    $('btnCloseInspector').addEventListener('click', () => { state.selectedId = null; state.details = null; renderList(); renderInspector(); });
    $('inspector').addEventListener('click', async (e) => {
      if (!state.selectedId) return;
      const L = t();
      const copyUrl = e.target.closest('[data-copy-url]');
      if (copyUrl) { try { await navigator.clipboard.writeText(copyUrl.dataset.copyUrl); toast(L.tCopied); } catch {} return; }
      const delTr = e.target.closest('[data-del-tracker]');
      if (delTr) { await api()?.remove_tracker(state.selectedId, delTr.dataset.delTracker); toast(L.tTrackerRemoved); pollDetails(); return; }
      const el = e.target.closest('[data-action]'); if (!el) return;
      const act = el.dataset.action;
      const item = state.torrents.find((x) => x.id === state.selectedId);
      if (act === 'toggle-sel') { await api()?.toggle_pause(state.selectedId); poll(); }
      else if (act === 'open-folder') { const r = await api()?.open_folder(state.selectedId); if (r?.error) toast(r.error, 'error'); }
      else if (act === 'move-storage' && item) { const d = await api()?.pick_folder(item.save_path); if (d) { const r = await api()?.move_storage(item.id, d); if (r?.error) toast(r.error, 'error'); else toast(L.tMoved); poll(); } }
      else if (act === 'limits' && item) openLimitsModal(item);
      else if (act === 'scan-now') {
        const r = await api()?.scan_torrent(state.selectedId);
        if (r?.error) toast(r.error, 'error');
        else { toast(L.tScanStarted); document.querySelector('.tab-btn[data-tab="security"]')?.click(); poll(); pollDetails(); }
      } else if (act === 'open-vt') {
        const u = el.dataset.url;
        if (u) api()?.open_external_url(u);
      } else if (act === 'recheck') { await api()?.recheck_torrent(state.selectedId); toast(L.tRecheck); poll(); }
      else if (act === 'reannounce') { await api()?.force_reannounce(state.selectedId); toast(L.tReannounce); }
      else if (act === 'add-tracker') { const url = $('newTrackerInput')?.value.trim(); if (!url) return; const r = await api()?.add_tracker(state.selectedId, url); if (r?.error) toast(r.error, 'error'); else { toast(L.tTrackerAdded); pollDetails(); } }
      else if (act === 'seq' && item) { await api()?.set_sequential(item.id, !item.sequential); toast(!item.sequential ? L.tSeqOn : L.tSeqOff); poll(); }
      else if (act === 'copy-hash') { try { await navigator.clipboard.writeText(state.selectedId); toast(L.tCopied); } catch { toast(L.tCopyFail, 'warn'); } }
      else if ((act === 'files-all' || act === 'files-none') && state.details?.files.length) {
        const prioMap = {};
        state.details.files.forEach((f) => { prioMap[f.index] = (act === 'files-all' ? 4 : 0); });
        await api()?.set_file_priorities(state.selectedId, prioMap); pollDetails();
      }
    });

    // Modals close
    document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => closeModal(b.dataset.close)));
    document.querySelectorAll('.modal-backdrop').forEach((bd) => bd.addEventListener('click', (e) => { if (e.target === bd) closeModal(bd.id); }));

    // Add torrent modal
    $('addFileSearch').addEventListener('input', renderAddFiles);
    $('btnAddSelectAll').addEventListener('click', () => { state.pendingAdd?.info.files.forEach((f) => { f._checked = true; }); renderAddFiles(); });
    $('btnAddSelectNone').addEventListener('click', () => { state.pendingAdd?.info.files.forEach((f) => { f._checked = false; }); renderAddFiles(); });
    $('btnAddBrowse').addEventListener('click', async () => { const d = await api()?.pick_folder($('addSavePath').value); if (d) { $('addSavePath').value = d; updateAddDiskHint(d); } });
    $('btnConfirmAdd').addEventListener('click', async () => {
      if (!state.pendingAdd) return;
      const sel = state.pendingAdd.info.files.filter((f) => f._checked).map((f) => f.index);
      if (!sel.length) return toast(t().tPickOneFile, 'warn');
      const r = await api()?.add_torrent({
        token: state.pendingAdd.token, save_path: $('addSavePath').value.trim(),
        selected_indices: sel, start_now: $('addStartNow').checked,
        sequential: $('addSequential').checked, category: getSelectValue('addCatWrap'),
      });
      if (r?.error) return toast(r.error, 'error');
      closeModal('addModal'); toast(t().tAdded); if (r?.id) state.selectedId = r.id; poll(); pollDetails();
    });

    // Magnet modal
    $('btnMagnetBrowse').addEventListener('click', async () => { const d = await api()?.pick_folder($('magnetSavePath').value); if (d) $('magnetSavePath').value = d; });
    $('btnConfirmMagnet').addEventListener('click', async () => {
      const uri = $('magnetInput').value.trim();
      if (!uri.toLowerCase().startsWith('magnet:?')) return toast(t().tInvalidMagnet, 'warn');
      const r = await api()?.add_magnet({
        uri, save_path: $('magnetSavePath').value.trim(), start_now: $('magnetStartNow').checked,
        sequential: $('magnetSequential').checked, category: getSelectValue('magnetCatWrap'),
      });
      if (r?.error) return toast(r.error, 'error');
      closeModal('magnetModal'); toast(t().tMagnetAdded); if (r?.id) state.selectedId = r.id; poll();
    });

    // Create .torrent modal
    $('btnCreatePickFile').addEventListener('click', async () => { const f = await api()?.pick_any_file(); if (f) { $('createSourcePath').value = f; if (!$('createOutPath').value) $('createOutPath').value = `${f}.torrent`; } });
    $('btnCreatePickFolder').addEventListener('click', async () => { const d = await api()?.pick_folder(''); if (d) { $('createSourcePath').value = d; if (!$('createOutPath').value) $('createOutPath').value = `${d}.torrent`; } });
    $('btnCreatePickOut').addEventListener('click', async () => {
      const src = $('createSourcePath').value.trim();
      const base = src ? `${src.split(/[\\/]/).pop()}.torrent` : 'output.torrent';
      const p = await api()?.pick_save_torrent_path(base);
      if (p) $('createOutPath').value = p;
    });
    $('btnConfirmCreate').addEventListener('click', async () => {
      const r = await api()?.create_torrent({
        source_path: $('createSourcePath').value.trim(), out_path: $('createOutPath').value.trim(),
        trackers: $('createTrackers').value, piece_size_kb: Number(getSelectValue('pieceSizeWrap')) || 0,
        comment: $('createComment').value.trim(), is_private: $('createPrivate').checked, seed_after: $('createSeedNow').checked,
      });
      if (r?.error) return toast(r.error, 'error');
      $('btnConfirmCreate').disabled = true;
      $('createProgressWrap').classList.remove('hidden');
      clearInterval(state.createPollTimer);
      state.createPollTimer = setInterval(async () => {
        const st = await api()?.get_create_state();
        if (!st) return;
        const pct = Math.round((st.progress || 0) * 100);
        $('createProgressFill').style.width = `${pct}%`;
        if (st.status === 'running') $('createStatusText').textContent = t().creatingProgress(pct);
        else if (st.status === 'done') {
          clearInterval(state.createPollTimer); $('btnConfirmCreate').disabled = false;
          $('createStatusText').textContent = t().createDone(st.out_path); toast(t().createDone(st.out_path)); poll();
        } else if (st.status === 'error') {
          clearInterval(state.createPollTimer); $('btnConfirmCreate').disabled = false;
          $('createStatusText').textContent = st.error; toast(st.error, 'error');
        }
      }, 250);
    });

    // Limits modal
    $('btnSaveLimits').addEventListener('click', async () => {
      if (!state.limitsId) return;
      const r = await api()?.set_torrent_limits({
        id: state.limitsId, dl_limit_kbps: Number($('limDl').value) || 0, ul_limit_kbps: Number($('limUl').value) || 0,
        ratio_limit: Number($('limRatio').value) || 0, seed_time_min: Number($('limSeedMin').value) || 0,
      });
      if (r?.error) return toast(r.error, 'error');
      closeModal('limitsModal'); toast(t().tLimitsSaved); poll();
    });

    // Remove modal
    $('btnConfirmRemove').addEventListener('click', async () => {
      if (!state.removeId) return;
      const del = $('removeDeleteFiles').checked;
      await api()?.remove_torrent(state.removeId, del);
      if (state.selectedId === state.removeId) { state.selectedId = null; state.details = null; }
      closeModal('removeModal'); toast(del ? t().tRemovedWithFiles : t().tRemoved); poll(); renderInspector();
    });

    // Security warning modal
    $('btnSecWarnOpen').addEventListener('click', async () => {
      const id = state.secWarnId; closeModal('secWarnModal');
      if (id) { const r = await api()?.open_target(id); if (r?.error) toast(r.error, 'error'); }
    });
    $('btnSecWarnDelete').addEventListener('click', async () => {
      const id = state.secWarnId; closeModal('secWarnModal');
      if (id) { await api()?.remove_torrent(id, true); if (state.selectedId === id) { state.selectedId = null; state.details = null; } toast(t().tRemovedWithFiles); poll(); renderInspector(); }
    });

    // VT API key controls in Settings
    $('btnToggleVtKey').addEventListener('click', () => {
      const inp = $('setVtKey');
      const hide = inp.type === 'text';
      inp.type = hide ? 'password' : 'text';
      $('btnToggleVtKey').textContent = hide ? t().show : t().hide;
    });
    $('btnTestVtKey').addEventListener('click', async () => {
      const L = t();
      $('vtKeyStatus').textContent = L.vtKeyTesting;
      const r = await api()?.test_vt_key($('setVtKey').value.trim());
      if (r?.ok) $('vtKeyStatus').textContent = r.warning || L.vtKeyOk;
      else $('vtKeyStatus').textContent = r?.error || 'Error';
    });

    // Settings actions
    $('btnSetBrowse').addEventListener('click', async () => { const d = await api()?.pick_folder($('setSavePath').value); if (d) { $('setSavePath').value = d; setSettingsDirty(true); } });
    $('btnWatchBrowse').addEventListener('click', async () => { const d = await api()?.pick_folder($('setWatchFolder').value); if (d) { $('setWatchFolder').value = d; setSettingsDirty(true); } });
    $('btnResetSettings').addEventListener('click', async () => {
      const r = await api()?.reset_settings();
      if (r?.settings) { state.settings = r.settings; state.categories = r.settings.categories || []; populateSettingsFields(r.settings); applyLanguage(r.settings.language || 'en'); applyTheme(r.settings.theme || 'auto'); refreshAllSelects(); renderCategoriesNav(); toast(t().tResetDone); poll(); }
    });
    $('btnCheckUpdates').addEventListener('click', () => checkUpdates({ silent: false, sourceOverride: $('setUpdateUrl').value.trim() }));
    $('btnDownloadUpdate').addEventListener('click', async () => {
      if (!state.availableUpdate?.download_url) return;
      $('btnDownloadUpdate').disabled = true;
      const r = await api()?.start_update_download(state.availableUpdate.download_url, state.availableUpdate.sha256 || '');
      if (r?.error) { $('updateStatusText').textContent = t().updateError(r.error); $('btnDownloadUpdate').disabled = false; return; }
      clearInterval(state.updatePollTimer);
      state.updatePollTimer = setInterval(async () => {
        const st = await api()?.get_update_download_state();
        if (st.status === 'downloading') { const pct = Math.round((st.progress || 0) * 100); $('updateProgressWrap').classList.remove('hidden'); $('updateProgressFill').style.width = `${pct}%`; $('updateStatusText').textContent = t().updateDownloading(pct); }
        else if (st.status === 'ready') { clearInterval(state.updatePollTimer); $('updateProgressFill').style.width = '100%'; $('updateStatusText').textContent = t().updateReady; $('btnDownloadUpdate').classList.add('hidden'); $('btnApplyUpdate').classList.remove('hidden'); }
        else if (st.status === 'error') { clearInterval(state.updatePollTimer); $('updateProgressWrap').classList.add('hidden'); $('updateStatusText').textContent = t().updateError(st.error || 'failed'); $('btnDownloadUpdate').disabled = false; }
      }, 350);
    });
    $('btnApplyUpdate').addEventListener('click', async () => { const r = await api()?.apply_update_and_restart(); if (r?.error) toast(r.error === 'not_frozen' ? t().tUpdateNotFrozen : r.error, 'warn'); });
    $('btnSaveSettings').addEventListener('click', async () => {
      const payload = {
        language: getSelectValue('langSelectWrap') || 'en',
        theme: getSelectValue('themeSelectWrap') || 'auto',
        accent: state.accent,
        save_path: $('setSavePath').value.trim(),
        dl_limit_kbps: Math.max(0, Number($('setDlLimit').value) || 0),
        ul_limit_kbps: Math.max(0, Number($('setUlLimit').value) || 0),
        turtle_dl_kbps: Math.max(0, Number($('setTurtleDl').value) || 0),
        turtle_ul_kbps: Math.max(0, Number($('setTurtleUl').value) || 0),
        max_active_downloads: Math.max(1, Number($('setMaxActive').value) || 5),
        max_connections: Math.max(20, Number($('setMaxConns').value) || 200),
        default_ratio_limit: Math.max(0, Number($('setDefaultRatio').value) || 0),
        default_seed_time_min: Math.max(0, Number($('setDefaultSeedMin').value) || 0),
        stop_on_complete: $('setStopOnComplete').checked,
        watch_folder_enabled: $('setWatchEnabled').checked,
        watch_folder: $('setWatchFolder').value.trim(),
        after_complete_action: getSelectValue('powerSelectWrap') || 'none',
        listen_port: Math.max(0, Math.min(65535, Number($('setPort').value) || 0)),
        encryption: getSelectValue('encSelectWrap') || 'enabled',
        enable_dht: $('setDht').checked, enable_pex: $('setPex').checked, enable_lsd: $('setLsd').checked,
        minimize_to_tray: $('setMinTray').checked, close_to_tray: $('setCloseTray').checked,
        start_with_windows: $('setAutostart').checked, native_notifications: $('setNativeNotify').checked,
        auto_scan_on_complete: $('setAutoScan').checked,
        scan_defender: $('setScanDefender').checked,
        scan_vt_enabled: $('setScanVtEnabled').checked,
        scan_vt_api_key: $('setVtKey').value.trim(),
        scan_vt_upload: $('setScanVtUpload').checked,
        scan_warn_before_open: $('setScanWarnOpen').checked,
        auto_check_updates: $('setAutoUpdate').checked, update_url: $('setUpdateUrl').value.trim(),
        categories: state.draftCategories,
      };
      const r = await api()?.save_settings(payload);
      if (r?.error) return toast(r.error, 'error');
      state.settings = r.settings || payload;
      state.categories = state.settings.categories || [];
      setSettingsDirty(false);
      applyLanguage(state.settings.language || 'en');
      applyTheme(state.settings.theme || 'auto');
      applyAccent(state.settings.accent || 'emerald');
      toast(t().tSettingsSaved); poll();
    });
    $('btnAssociate').addEventListener('click', async () => { const r = await api()?.associate_torrent_ext(); if (r?.error) toast(r.error, 'error'); else { state.isAssociated = true; $('btnAssociate').textContent = t().assocLinked; toast(t().tAssociated); } });
    $('btnAssociateMagnet').addEventListener('click', async () => { const r = await api()?.associate_magnet_protocol(); if (r?.error) toast(r.error, 'error'); else { state.isMagnetAssociated = true; $('btnAssociateMagnet').textContent = t().assocMagnetLinked; toast(t().tMagnetAssociated); } });
    $('btnOpenDataDir').addEventListener('click', () => api()?.open_data_dir());

    // Drag & Drop
    window.addEventListener('dragenter', (e) => { if (Array.from(e.dataTransfer?.types || []).includes('Files')) { e.preventDefault(); state.dragDepth++; $('dropOverlay').classList.remove('hidden'); } });
    window.addEventListener('dragover', (e) => { if (Array.from(e.dataTransfer?.types || []).includes('Files')) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; } });
    window.addEventListener('dragleave', (e) => { if (Array.from(e.dataTransfer?.types || []).includes('Files')) { e.preventDefault(); state.dragDepth = Math.max(0, state.dragDepth - 1); if (!state.dragDepth) $('dropOverlay').classList.add('hidden'); } });
    window.addEventListener('drop', (e) => { e.preventDefault(); state.dragDepth = 0; $('dropOverlay').classList.add('hidden'); if (e.dataTransfer?.files?.length) handleDroppedFile(e.dataTransfer.files[0]); });

    // Hotkeys
    window.addEventListener('keydown', async (e) => {
      const inInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);
      if (e.key === 'Escape') {
        $('ctxMenu').classList.add('hidden');
        if (Array.from(selectRegistry.values()).some((en) => en.el.classList.contains('open'))) return closeAllSelects();
        for (const id of ['addModal', 'magnetModal', 'removeModal', 'createModal', 'limitsModal', 'secWarnModal']) {
          if (!$(id).classList.contains('hidden')) return closeModal(id);
        }
        if (state.view === 'settings') return showTorrentsView();
        if (state.selectedId) { state.selectedId = null; state.details = null; renderList(); renderInspector(); }
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'o') { e.preventDefault(); openTorrentDialog(); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'm') { e.preventDefault(); openMagnetModal(); }
      else if (!inInput && !anyModalOpen() && e.code === 'Space' && state.selectedId) { e.preventDefault(); await api()?.toggle_pause(state.selectedId); poll(); }
      else if (!inInput && !anyModalOpen() && e.key === 'Delete' && state.selectedId) {
        const item = state.torrents.find((x) => x.id === state.selectedId);
        if (item) { state.removeId = item.id; $('removeName').textContent = item.name; $('removeDeleteFiles').checked = false; openModal('removeModal'); }
      }
    });
    window.addEventListener('resize', drawSpeedChart);
  }

  async function init() {
    wireEvents(); drawSpeedChart();
    const a = api();
    try {
      const [info, s, ws, sysTheme, pwr] = await Promise.all([
        a?.get_app_info(), a?.get_settings(), a?.get_windows_status(), a?.get_system_theme(), a?.get_power_state(),
      ]);
      if (info?.version) state.appVersion = info.version;
      if (s) { state.settings = s; state.categories = s.categories || []; }
      if (ws) { state.isAssociated = !!ws.torrent; state.isMagnetAssociated = !!ws.magnet; }
      if (sysTheme === 'light' || sysTheme === 'dark') state.sysTheme = sysTheme;
      if (pwr?.action && pwr.action !== 'none') showPowerBanner(pwr);
      try { updateMaximizeIcon(await a?.win_is_maximized()); } catch {}
      applyAccent((s && s.accent) || 'emerald');
      applyTheme((s && s.theme) || 'auto', { syncNative: true });
      applyLanguage(s && s.language === 'ru' ? 'ru' : 'en');
    } catch {
      applyAccent('emerald'); applyTheme('auto', { syncNative: false }); applyLanguage('en');
    }

    const mq = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)');
    if (mq?.addEventListener) {
      mq.addEventListener('change', async () => {
        try { const st = await a?.get_system_theme(); if (st === 'light' || st === 'dark') state.sysTheme = st; } catch {}
        if (state.themePref === 'auto') applyTheme('auto', { syncNative: true });
      });
    }

    await poll();
    state.pollTimer = setInterval(poll, 1000);
    state.detailTimer = setInterval(pollDetails, 1500);
    try { const pending = await a?.consume_pending_opens(); if (pending?.length) window.__ringTorrentOpenPayload(pending[0]); } catch {}

    if (state.settings?.auto_check_updates && state.settings?.update_url) {
      setTimeout(() => checkUpdates({ silent: true }), 2500);
      state.updateCheckInterval = setInterval(() => {
        if (state.settings?.auto_check_updates && state.settings?.update_url) checkUpdates({ silent: true });
      }, 6 * 60 * 60 * 1000);
    }
  }

  if (window.pywebview?.api) init();
  else window.addEventListener('pywebviewready', init, { once: true });
})();
