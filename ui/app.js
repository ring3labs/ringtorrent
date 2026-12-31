(() => {
  'use strict';

  const I18N = {
    en: {
      locale: 'en-US',
      units: ['B', 'KB', 'MB', 'GB', 'TB'],
      perSec: '/s',
      etaSec: 's', etaMin: 'm', etaHr: 'h', etaDay: 'd',
      state: {
        downloading: 'Downloading',
        seeding: 'Seeding',
        completed: 'Completed',
        paused: 'Paused',
        queued: 'Queued',
        checking: 'Checking',
        metadata: 'Metadata',
        error: 'Error',
      },
      addTorrent: 'Add .torrent',
      addTorrentTitle: 'Open .torrent file (Ctrl+O)',
      addMagnetTitle: 'Add magnet link (Ctrl+M)',
      filterAll: 'All',
      filterDownloading: 'Downloading',
      filterSeeding: 'Seeding',
      filterActive: 'Active',
      filterPaused: 'Paused',
      filterCompleted: 'Completed',
      filterError: 'Errors',
      dhtStarting: 'DHT: starting...',
      dhtNodes: (n) => `DHT: ${n} nodes`,
      dhtOff: 'DHT: off',
      freeDisk: (s) => `Free: ${s}`,
      settings: 'Settings',
      limitBadge: 'Limit',
      searchPlaceholder: 'Search torrents...',
      clear: 'Clear',
      sortNewest: 'Newest first',
      sortName: 'By name',
      sortProgress: 'By progress',
      sortSpeed: 'By speed',
      sortSize: 'By size',
      resumeAll: 'All',
      resumeAllTitle: 'Resume all',
      pauseAll: 'Pause',
      pauseAllTitle: 'Pause all',
      emptyTitleHtml: 'Drop a <code>.torrent</code> file here',
      emptyDesc: 'Or pick a file manually. No ads, no subscriptions, no clutter — just fast downloads.',
      emptyChoose: 'Choose .torrent file',
      emptyMagnet: 'Paste magnet link',
      emptyHintHtml: 'Shortcuts: <kbd>Ctrl+O</kbd> open file · <kbd>Ctrl+M</kbd> magnet · <kbd>Space</kbd> pause',
      noMatches: 'No torrents match the selected filter or search.',
      waitingMeta: 'Waiting for metadata…',
      etaLeft: (s) => `Left: ${s}`,
      seedsPeers: (s, p) => `Seeds: ${s} · Peers: ${p}`,
      resume: 'Resume',
      pause: 'Pause',
      openFolder: 'Open folder',
      remove: 'Remove',
      tabOverview: 'Overview',
      tabFiles: 'Files',
      tabTrackers: 'Trackers',
      tabPeers: 'Peers',
      hidePanel: 'Hide panel (Esc)',
      dropTitleHtml: 'Release the <code>.torrent</code> file',
      dropDesc: 'Choose folder and files before starting the download',
      ovDownloaded: 'Downloaded',
      ovUploaded: 'Uploaded / Ratio',
      ovSeedsPeers: 'Seeds / Peers',
      ovAdded: 'Added',
      ovSavePath: 'Save folder',
      ovSavePathTitle: 'Click to open folder',
      ovHash: 'Info-Hash (click to copy)',
      ovHashTitle: 'Click to copy Info-Hash',
      piecesTitle: 'Downloaded pieces map',
      recheck: 'Force recheck',
      seqOn: 'Sequential: ON',
      seqOff: 'Sequential: OFF',
      loadingFiles: 'Loading file list…',
      loadingTrackers: 'Loading trackers…',
      loadingPeers: 'Loading peers…',
      noMetaYet: 'Metadata not received yet. Waiting for peers.',
      filesHint: 'Uncheck a file to skip downloading it',
      selectAllFull: 'Select all',
      selectNoneFull: 'Unselect all',
      colFile: 'File',
      colSize: 'Size',
      colProgress: 'Progress',
      noTrackers: 'No trackers listed (using DHT / PEX / LSD).',
      colTracker: 'Tracker',
      colStatus: 'Status',
      colTier: 'Tier',
      trackerOk: 'Working',
      trackerConn: 'Connecting…',
      noPeers: 'No connected peers right now.',
      colClient: 'Client',
      colDl: '↓ Speed',
      colUl: '↑ Speed',
      addModalTitle: 'Add torrent',
      addMetaSub: (n, sz, h) => `${n} file(s) · ${sz} · ${h}…`,
      saveFolder: 'Save folder',
      browse: 'Browse…',
      diskFreeHint: (s) => `Free disk space: ${s}`,
      filesLabel: 'Files',
      filesSelected: (a, b, sz) => `${a} of ${b} · ${sz}`,
      filterFilesPlaceholder: 'Filter files...',
      selectAll: 'All',
      selectNone: 'None',
      startNow: 'Start download immediately',
      startImmediately: 'Start immediately',
      sequential: 'Sequential download',
      cancel: 'Cancel',
      download: 'Download',
      magnetTitle: 'Add magnet link',
      magnetSub: 'File list will load automatically after peers connect',
      add: 'Add',
      removeTitle: 'Remove torrent',
      deleteFiles: 'Also delete downloaded files from disk',
      settingsTitle: 'Settings',
      settingsSub: 'Customize RingTorrent — changes apply after saving',
      backToDownloads: 'Downloads',
      unsavedChanges: 'Unsaved changes',
      revert: 'Revert',
      saveChanges: 'Save changes',
      secGeneral: 'General',
      secGeneralDesc: 'Appearance, language, and default storage folder.',
      secDownloads: 'Downloads & Speed',
      secDownloadsDesc: 'Control bandwidth limits, concurrency, and seeding behavior.',
      secNetwork: 'Network & Privacy',
      secNetworkDesc: 'Peer discovery protocols, listening port, and encryption.',
      secWindows: 'Windows',
      secWindowsDesc: 'File associations and local portable app storage.',
      secUpdates: 'Updates',
      secUpdatesDesc: 'Verified updates directly from GitHub Releases with SHA-256 check.',
      languageLabel: 'Language',
      languageDesc: 'Interface language updates instantly.',
      themeLabel: 'Theme',
      themeDesc: 'Follow Windows theme or choose Dark / Light.',
      themeAuto: 'Auto (System)',
      themeDark: 'Dark',
      themeLight: 'Light',
      encryptionLabel: 'Protocol encryption',
      encryptionDesc: 'Prefer encrypted BitTorrent connections.',
      encEnabled: 'Prefer encrypted',
      encForced: 'Require encrypted',
      encDisabled: 'Disabled',
      defaultSaveFolder: 'Default download folder',
      dlLimitLabel: 'Download limit (KB/s, 0 = unlimited)',
      ulLimitLabel: 'Upload limit (KB/s, 0 = unlimited)',
      maxActiveLabel: 'Max active downloads',
      maxConnsLabel: 'Max connections',
      portLabel: 'Listen port (0 = random)',
      portDesc: 'TCP/UDP port for incoming peer connections.',
      stopOnComplete: 'Stop seeding after completion',
      stopOnCompleteDesc: 'Automatically pause torrents once they reach 100%.',
      dhtLabel: 'DHT (trackerless peers)',
      dhtDesc: 'Find peers directly even if a tracker is offline.',
      pexLabel: 'PEX (peer exchange)',
      pexDesc: 'Share peer lists with already connected peers.',
      lsdLabel: 'LSD (local peer discovery)',
      lsdDesc: 'Discover peers on your local Wi-Fi or LAN.',
      updatesTitle: 'RingTorrent',
      autoCheckUpdatesDesc: 'Shows an in-app banner and dot badge when a new release is out.',
      updateSourceLabel: 'Update source (GitHub repo or manifest.json)',
      dataFolderDesc: 'Stores settings and resume data outside OneDrive to prevent locks.',
      winMinimize: 'Minimize',
      winMaximize: 'Maximize',
      winRestore: 'Restore',
      winClose: 'Close',
      updateIdle: 'Ready to check for updates',
      updateChecking: 'Checking for updates…',
      updateUnconfigured: 'No update source configured yet. Enter a GitHub repo (owner/repo) or manifest JSON URL below.',
      updateUpToDate: (v) => `You are up to date (v${v})`,
      updateAvailable: (v) => `Update available: v${v}`,
      updateAvailableNoExe: (v) => `Update v${v} available (no .exe asset found)`,
      updateDownloading: (pct) => `Downloading update… ${pct}%`,
      updateReady: 'Update downloaded. Restart to apply.',
      updateError: (e) => `Update check failed: ${e}`,
      updateInvalidUrl: 'Enter a valid GitHub repo (owner/repo) or HTTPS manifest URL.',
      updateOpenRelease: 'Open release page',
      checkUpdates: 'Check for updates',
      downloadUpdate: 'Download & install',
      restartUpdate: 'Restart & apply',
      autoCheckUpdates: 'Auto-check for updates (startup & every 6h)',
      bannerUpdateText: (v) => `New version available: RingTorrent v${v}`,
      bannerOpenUpdate: 'View & install',
      dismiss: 'Dismiss',
      updateUrlPlaceholder: 'ring3labs/ringtorrent or manifest.json URL',
      assocTitleHtml: 'Open <code>.torrent</code> with double-click',
      assocSub: 'Registers .torrent file association for the current user (no admin rights required)',
      assocLink: 'Link .torrent',
      assocLinked: 'Linked ✓',
      dataFolder: 'Data folder',
      close: 'Close',
      save: 'Save',
      // Toasts
      tResumedAll: 'All downloads resumed',
      tPausedAll: 'All downloads paused',
      tRecheck: 'File recheck started',
      tSeqOn: 'Sequential download enabled',
      tSeqOff: 'Sequential download disabled',
      tCopied: 'Info-Hash copied to clipboard',
      tCopyFail: 'Could not copy to clipboard',
      tPickOneFile: 'Select at least one file to download',
      tAdded: 'Torrent added',
      tInvalidMagnet: 'Enter a valid magnet link (starts with magnet:?)',
      tMagnetAdded: 'Magnet link added',
      tRemovedWithFiles: 'Torrent and files removed',
      tRemoved: 'Torrent removed from list',
      tSettingsSaved: 'Settings saved',
      tAssociated: '.torrent extension linked to RingTorrent',
      tOnlyTorrent: 'Only .torrent files are supported',
      tReadFail: (e) => `Failed to read file: ${e}`,
      tCompleted: (n) => `Download complete: ${n}`,
      tVerifiedExisting: (n) => `File already on disk — hash verified: ${n}`,
      tUpdateToast: (v) => `Update available: v${v} (open Settings)`,
      tUpdateNotFrozen: 'Self-update works only in the packaged RingTorrent.exe',
    },
    ru: {
      locale: 'ru-RU',
      units: ['Б', 'КБ', 'МБ', 'ГБ', 'ТБ'],
      perSec: '/с',
      etaSec: 'с', etaMin: 'мин', etaHr: 'ч', etaDay: 'д',
      state: {
        downloading: 'Загрузка',
        seeding: 'Раздача',
        completed: 'Готово',
        paused: 'Пауза',
        queued: 'В очереди',
        checking: 'Проверка',
        metadata: 'Метаданные',
        error: 'Ошибка',
      },
      addTorrent: 'Добавить .torrent',
      addTorrentTitle: 'Открыть .torrent файл (Ctrl+O)',
      addMagnetTitle: 'Добавить magnet-ссылку (Ctrl+M)',
      filterAll: 'Все',
      filterDownloading: 'Загружаются',
      filterSeeding: 'Раздаются',
      filterActive: 'Активные',
      filterPaused: 'На паузе',
      filterCompleted: 'Завершённые',
      filterError: 'Ошибки',
      dhtStarting: 'DHT: запуск...',
      dhtNodes: (n) => `DHT: ${n} узл.`,
      dhtOff: 'DHT: выкл.',
      freeDisk: (s) => `Свободно: ${s}`,
      settings: 'Настройки',
      limitBadge: 'Лимит',
      searchPlaceholder: 'Поиск по названию...',
      clear: 'Очистить',
      sortNewest: 'Сначала новые',
      sortName: 'По имени',
      sortProgress: 'По прогрессу',
      sortSpeed: 'По скорости',
      sortSize: 'По размеру',
      resumeAll: 'Все',
      resumeAllTitle: 'Возобновить все',
      pauseAll: 'Пауза',
      pauseAllTitle: 'Поставить все на паузу',
      emptyTitleHtml: 'Перетащите <code>.torrent</code> файл сюда',
      emptyDesc: 'Или выберите файл вручную. Никакой рекламы, подписок и лишних окон — только быстрые загрузки.',
      emptyChoose: 'Выбрать .torrent файл',
      emptyMagnet: 'Вставить magnet-ссылку',
      emptyHintHtml: 'Горячие клавиши: <kbd>Ctrl+O</kbd> открыть файл · <kbd>Ctrl+M</kbd> magnet · <kbd>Space</kbd> пауза',
      noMatches: 'Ничего не найдено по выбранному фильтру или поиску.',
      waitingMeta: 'Ожидание метаданных…',
      etaLeft: (s) => `Осталось: ${s}`,
      seedsPeers: (s, p) => `Сиды: ${s} · Пиры: ${p}`,
      resume: 'Возобновить',
      pause: 'Пауза',
      openFolder: 'Открыть папку',
      remove: 'Удалить',
      tabOverview: 'Обзор',
      tabFiles: 'Файлы',
      tabTrackers: 'Трекеры',
      tabPeers: 'Пиры',
      hidePanel: 'Скрыть панель (Esc)',
      dropTitleHtml: 'Отпустите <code>.torrent</code> файл',
      dropDesc: 'Откроется выбор папки и файлов перед началом загрузки',
      ovDownloaded: 'Скачано',
      ovUploaded: 'Отдано / Рейтинг',
      ovSeedsPeers: 'Сиды / Пиры',
      ovAdded: 'Добавлен',
      ovSavePath: 'Папка сохранения',
      ovSavePathTitle: 'Нажмите, чтобы открыть папку',
      ovHash: 'Info-Hash (нажмите для копирования)',
      ovHashTitle: 'Нажмите, чтобы скопировать Info-Hash',
      piecesTitle: 'Карта скачанных частей',
      recheck: 'Перехешировать',
      seqOn: 'Последовательно: ВКЛ',
      seqOff: 'Последовательно: ВЫКЛ',
      loadingFiles: 'Загрузка списка файлов…',
      loadingTrackers: 'Загрузка трекеров…',
      loadingPeers: 'Загрузка пиров…',
      noMetaYet: 'Метаданные ещё не получены. Подождите подключения к пирам.',
      filesHint: 'Снимите галочку, чтобы пропустить файл',
      selectAllFull: 'Выбрать все',
      selectNoneFull: 'Снять все',
      colFile: 'Файл',
      colSize: 'Размер',
      colProgress: 'Прогресс',
      noTrackers: 'Трекеры не указаны (используются DHT / PEX / LSD).',
      colTracker: 'Трекер',
      colStatus: 'Статус',
      colTier: 'Уровень',
      trackerOk: 'Работает',
      trackerConn: 'Подключение…',
      noPeers: 'Сейчас нет подключённых пиров.',
      colClient: 'Клиент',
      colDl: '↓ Скорость',
      colUl: '↑ Скорость',
      addModalTitle: 'Добавить торрент',
      addMetaSub: (n, sz, h) => `${n} файл(ов) · ${sz} · ${h}…`,
      saveFolder: 'Папка сохранения',
      browse: 'Обзор…',
      diskFreeHint: (s) => `Свободно на диске: ${s}`,
      filesLabel: 'Файлы',
      filesSelected: (a, b, sz) => `${a} из ${b} · ${sz}`,
      filterFilesPlaceholder: 'Фильтр файлов...',
      selectAll: 'Все',
      selectNone: 'Ни одного',
      startNow: 'Запустить загрузку сразу',
      startImmediately: 'Запустить сразу',
      sequential: 'Последовательная загрузка',
      cancel: 'Отмена',
      download: 'Скачать',
      magnetTitle: 'Добавить magnet-ссылку',
      magnetSub: 'Список файлов подтянется автоматически после поиска пиров',
      add: 'Добавить',
      removeTitle: 'Удалить торрент',
      deleteFiles: 'Также удалить скачанные файлы с диска',
      settingsTitle: 'Настройки',
      settingsSub: 'Настройка RingTorrent — изменения сохраняются кнопкой справа',
      backToDownloads: 'Загрузки',
      unsavedChanges: 'Есть изменения',
      revert: 'Сбросить',
      saveChanges: 'Сохранить',
      secGeneral: 'Общие',
      secGeneralDesc: 'Внешний вид, язык и папка загрузки по умолчанию.',
      secDownloads: 'Загрузки и скорость',
      secDownloadsDesc: 'Лимиты скорости, одновременные загрузки и раздача.',
      secNetwork: 'Сеть и приватность',
      secNetworkDesc: 'Поиск пиров, порт прослушивания и шифрование.',
      secWindows: 'Windows',
      secWindowsDesc: 'Ассоциации файлов и локальная папка данных.',
      secUpdates: 'Обновления',
      secUpdatesDesc: 'Проверенные обновления из GitHub Releases с SHA-256.',
      languageLabel: 'Язык',
      languageDesc: 'Язык интерфейса переключается мгновенно.',
      themeLabel: 'Тема оформления',
      themeDesc: 'Следовать теме Windows или выбрать вручную.',
      themeAuto: 'Авто (системная)',
      themeDark: 'Тёмная',
      themeLight: 'Светлая',
      encryptionLabel: 'Шифрование протокола',
      encryptionDesc: 'Предпочитать шифрованные BitTorrent-соединения.',
      encEnabled: 'Предпочитать шифрование',
      encForced: 'Только шифрованные',
      encDisabled: 'Отключено',
      defaultSaveFolder: 'Папка загрузки по умолчанию',
      dlLimitLabel: 'Лимит загрузки (КБ/с, 0 = без лимита)',
      ulLimitLabel: 'Лимит отдачи (КБ/с, 0 = без лимита)',
      maxActiveLabel: 'Макс. активных загрузок',
      maxConnsLabel: 'Макс. соединений',
      portLabel: 'Порт прослушивания (0 = случайно)',
      portDesc: 'TCP/UDP порт для входящих подключений пиров.',
      stopOnComplete: 'Останавливать раздачу после скачивания',
      stopOnCompleteDesc: 'Автоматически ставить на паузу после 100%.',
      dhtLabel: 'DHT (поиск пиров без трекера)',
      dhtDesc: 'Находит пиров даже если трекер недоступен.',
      pexLabel: 'PEX (обмен пирами)',
      pexDesc: 'Обмен списками пиров с подключёнными участниками.',
      lsdLabel: 'LSD (поиск в локальной сети)',
      lsdDesc: 'Поиск пиров внутри вашей Wi-Fi или LAN сети.',
      updatesTitle: 'RingTorrent',
      autoCheckUpdatesDesc: 'Показывает баннер и точку на кнопке настроек при выходе релиза.',
      updateSourceLabel: 'Источник обновлений (GitHub или manifest.json)',
      dataFolderDesc: 'Хранит настройки и прогресс вне OneDrive без блокировок.',
      winMinimize: 'Свернуть',
      winMaximize: 'Развернуть',
      winRestore: 'Восстановить',
      winClose: 'Закрыть',
      updateIdle: 'Готово к проверке обновлений',
      updateChecking: 'Проверка обновлений…',
      updateUnconfigured: 'Источник обновлений не указан. Укажите GitHub-репозиторий (owner/repo) или ссылку на manifest.json ниже.',
      updateUpToDate: (v) => `Установлена последняя версия (v${v})`,
      updateAvailable: (v) => `Доступно обновление: v${v}`,
      updateAvailableNoExe: (v) => `Доступна версия v${v} (файл .exe не найден)`,
      updateDownloading: (pct) => `Скачивание обновления… ${pct}%`,
      updateReady: 'Обновление скачано. Перезапустите для установки.',
      updateError: (e) => `Ошибка проверки: ${e}`,
      updateInvalidUrl: 'Укажите корректный GitHub (owner/repo) или HTTPS-ссылку на manifest.json.',
      updateOpenRelease: 'Открыть страницу релиза',
      checkUpdates: 'Проверить обновления',
      downloadUpdate: 'Скачать и установить',
      restartUpdate: 'Перезапустить',
      autoCheckUpdates: 'Проверять обновления (при запуске и каждые 6 ч)',
      bannerUpdateText: (v) => `Доступна новая версия: RingTorrent v${v}`,
      bannerOpenUpdate: 'Открыть и обновить',
      dismiss: 'Скрыть',
      updateUrlPlaceholder: 'ring3labs/ringtorrent или ссылка на manifest.json',
      assocTitleHtml: 'Открывать <code>.torrent</code> двойным кликом',
      assocSub: 'Привязывает расширение .torrent к этому приложению для текущего пользователя (без прав администратора)',
      assocLink: 'Связать .torrent',
      assocLinked: 'Привязано ✓',
      dataFolder: 'Папка данных',
      close: 'Закрыть',
      save: 'Сохранить',
      // Toasts
      tResumedAll: 'Все загрузки возобновлены',
      tPausedAll: 'Все загрузки на паузе',
      tRecheck: 'Запущена проверка файлов',
      tSeqOn: 'Последовательная загрузка включена',
      tSeqOff: 'Последовательная загрузка выключена',
      tCopied: 'Info-Hash скопирован в буфер',
      tCopyFail: 'Не удалось скопировать',
      tPickOneFile: 'Выберите хотя бы один файл для загрузки',
      tAdded: 'Торрент добавлен',
      tInvalidMagnet: 'Введите корректную magnet-ссылку (начинается с magnet:?)',
      tMagnetAdded: 'Magnet-ссылка добавлена',
      tRemovedWithFiles: 'Торрент и файлы удалены',
      tRemoved: 'Торрент удалён из списка',
      tSettingsSaved: 'Настройки сохранены',
      tAssociated: 'Расширение .torrent привязано к RingTorrent',
      tOnlyTorrent: 'Поддерживаются только файлы с расширением .torrent',
      tReadFail: (e) => `Не удалось прочитать файл: ${e}`,
      tCompleted: (n) => `Загрузка завершена: ${n}`,
      tVerifiedExisting: (n) => `Файл уже есть на диске — проверен по хешу: ${n}`,
      tUpdateToast: (v) => `Доступно обновление: v${v} (откройте Настройки)`,
      tUpdateNotFrozen: 'Самообновление работает только в собранном RingTorrent.exe',
    },
  };

  const state = {
    lang: 'en',
    themePref: 'auto',
    resolvedTheme: 'dark',
    sysTheme: 'dark',
    appVersion: '1.4.0',
    view: 'torrents', // torrents | settings
    settingsSection: 'general',
    settingsDirty: false,
    isMaximized: false,
    isAssociated: false,
    torrents: [],
    stats: null,
    filter: 'all',
    search: '',
    sort: 'added_desc',
    selectedId: null,
    activeTab: 'overview',
    details: null,
    dlHistory: new Array(60).fill(0),
    ulHistory: new Array(60).fill(0),
    pendingAdd: null,
    removeId: null,
    settings: null,
    pollTimer: null,
    detailTimer: null,
    updatePollTimer: null,
    updateCheckInterval: null,
    availableUpdate: null,
    bannerDismissedVersion: '',
    lastToastedVersion: '',
    prevStates: new Map(),
    dragDepth: 0,
    lastInspectorOverviewSig: '',
    lastInspectorDetailsSig: '',
  };

  const $ = (id) => document.getElementById(id);

  function t() {
    return I18N[state.lang] || I18N.en;
  }

  function api() {
    return window.pywebview && window.pywebview.api ? window.pywebview.api : null;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function fmtBytes(bytes) {
    const L = t();
    const n = Number(bytes) || 0;
    if (n <= 0) return `0 ${L.units[0]}`;
    const i = Math.min(L.units.length - 1, Math.floor(Math.log(n) / Math.log(1024)));
    const val = n / Math.pow(1024, i);
    const digits = i === 0 ? 0 : val >= 100 ? 0 : val >= 10 ? 1 : 2;
    return `${val.toFixed(digits)} ${L.units[i]}`;
  }

  function fmtSpeed(bps) {
    return `${fmtBytes(bps)}${t().perSec}`;
  }

  function fmtEta(sec) {
    const L = t();
    const s = Number(sec);
    if (!Number.isFinite(s) || s < 0 || s > 365 * 86400) return '∞';
    if (s < 60) return `${Math.round(s)} ${L.etaSec}`;
    if (s < 3600) {
      const m = Math.floor(s / 60);
      const r = Math.round(s % 60);
      return `${m} ${L.etaMin} ${r} ${L.etaSec}`;
    }
    if (s < 86400) {
      const h = Math.floor(s / 3600);
      const m = Math.floor((s % 3600) / 60);
      return `${h} ${L.etaHr} ${m} ${L.etaMin}`;
    }
    const d = Math.floor(s / 86400);
    const h = Math.floor((s % 86400) / 3600);
    return `${d} ${L.etaDay} ${h} ${L.etaHr}`;
  }

  function fmtDate(ts) {
    if (!ts) return '—';
    const d = new Date(ts * 1000);
    return d.toLocaleString(t().locale, {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  function applyLanguage(lang) {
    state.lang = lang === 'ru' ? 'ru' : 'en';
    const L = t();
    document.documentElement.lang = state.lang;

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (typeof L[key] === 'string') {
        el.textContent = L[key];
      }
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
    if (state.availableUpdate) {
      $('updateBannerText').textContent = L.bannerUpdateText(state.availableUpdate.latest_version);
    }

    $('emptyTitle').innerHTML = L.emptyTitleHtml;
    $('emptyHint').innerHTML = L.emptyHintHtml;
    $('dropTitle').innerHTML = L.dropTitleHtml;
    $('assocTitle').innerHTML = L.assocTitleHtml;
    $('brandSub').textContent = `ring3labs · v${state.appVersion}`;
    $('tbVer').textContent = `v${state.appVersion}`;
    $('appVersionBadge').textContent = `v${state.appVersion}`;
    $('btnAssociate').textContent = state.isAssociated ? L.assocLinked : L.assocLink;
    $('winMin').title = L.winMinimize;
    $('winMax').title = state.isMaximized ? L.winRestore : L.winMaximize;
    $('winClose').title = L.winClose;
    refreshAllSelects();

    if (state.stats) {
      $('globalDlSpeed').textContent = fmtSpeed(state.stats.dl_speed);
      $('globalUlSpeed').textContent = fmtSpeed(state.stats.ul_speed);
      $('dhtStatus').textContent = state.stats.dht_enabled
        ? L.dhtNodes(state.stats.dht_nodes)
        : L.dhtOff;
      $('diskFree').textContent = L.freeDisk(fmtBytes(state.stats.disk_free));
    } else {
      $('dhtStatus').textContent = L.dhtStarting;
      $('diskFree').textContent = L.freeDisk('—');
    }

    state.lastInspectorOverviewSig = '';
    state.lastInspectorDetailsSig = '';
    renderList();
    if (state.selectedId) renderInspector();
    if (state.pendingAdd) renderAddFiles();
  }

  function applyTheme(pref, { syncNative = true } = {}) {
    const clean = (pref === 'light' || pref === 'dark') ? pref : 'auto';
    state.themePref = clean;
    const mqLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
    const sys = state.sysTheme || (mqLight ? 'light' : 'dark');
    const resolved = clean === 'auto' ? sys : clean;
    state.resolvedTheme = resolved;
    document.documentElement.setAttribute('data-theme', resolved);
    drawSpeedChart();
    if (syncNative) {
      api()?.apply_theme_chrome(resolved);
    }
  }

  function toast(msg, kind = 'info', options = {}) {
    const stack = $('toastStack');
    const el = document.createElement('div');
    el.className = `toast ${kind}${options.onClick ? ' clickable' : ''}`;
    el.textContent = msg;
    const dismiss = () => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(6px)';
      el.style.transition = 'opacity 0.2s, transform 0.2s';
      setTimeout(() => el.remove(), 220);
    };
    if (options.onClick) {
      el.addEventListener('click', () => {
        options.onClick();
        dismiss();
      });
    }
    stack.appendChild(el);
    setTimeout(dismiss, options.duration || 3600);
  }

  function openModal(id) {
    $(id).classList.remove('hidden');
  }
  function closeModal(id) {
    $(id).classList.add('hidden');
    if (id === 'addModal') state.pendingAdd = null;
    if (id === 'removeModal') state.removeId = null;
  }

  function anyModalOpen() {
    return ['addModal', 'magnetModal', 'removeModal']
      .some((id) => !$(id).classList.contains('hidden'));
  }

  // ---- Custom Dropdowns (.cselect) ----
  const selectRegistry = new Map();

  function closeAllSelects(exceptId = null) {
    for (const [id, entry] of selectRegistry.entries()) {
      if (id !== exceptId) entry.el.classList.remove('open', 'flip-up');
    }
  }

  function mountSelect(elId, getOptions, onChange) {
    const el = $(elId);
    if (!el) return;
    const entry = {
      el,
      value: el.dataset.value || '',
      getOptions,
      onChange,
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
              <button type="button" class="cselect-opt ${o.value === this.value ? 'selected' : ''}" data-opt="${escapeHtml(o.value)}" role="option" aria-selected="${o.value === this.value}">
                <span>${escapeHtml(o.label)}</span>
                <svg class="cselect-check" viewBox="0 0 16 16" fill="none"><path d="m3.5 8.2 3 3 6-6.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
              </button>`).join('')}
          </div>`;

        const trigger = this.el.querySelector('.cselect-trigger');
        trigger.addEventListener('click', (e) => {
          e.stopPropagation();
          const willOpen = !this.el.classList.contains('open');
          closeAllSelects(elId);
          if (willOpen) {
            const rect = trigger.getBoundingClientRect();
            const spaceBelow = window.innerHeight - rect.bottom;
            this.el.classList.toggle('flip-up', spaceBelow < 220 && rect.top > 220);
            this.el.classList.add('open');
          } else {
            this.el.classList.remove('open', 'flip-up');
          }
        });

        this.el.querySelectorAll('.cselect-opt').forEach((optBtn) => {
          optBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const val = optBtn.dataset.opt;
            const changed = val !== this.value;
            this.value = val;
            this.el.dataset.value = val;
            this.el.classList.remove('open', 'flip-up');
            this.render();
            if (changed && this.onChange) this.onChange(val);
          });
        });
      },
      setValue(val) {
        this.value = val;
        this.el.dataset.value = val;
        this.render();
      },
    };
    selectRegistry.set(elId, entry);
    entry.render();
    return entry;
  }

  function refreshAllSelects() {
    for (const entry of selectRegistry.values()) entry.render();
  }

  function getSelectValue(elId) {
    return selectRegistry.get(elId)?.value || $(elId)?.dataset.value || '';
  }

  function setSelectValue(elId, val) {
    selectRegistry.get(elId)?.setValue(val);
  }

  // ---- Window Maximize Icon ----
  function updateMaximizeIcon(isMax) {
    state.isMaximized = !!isMax;
    const svg = $('winMaxIcon');
    if (svg) {
      svg.innerHTML = isMax
        ? '<path d="M3.5 4.3V3a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H8.2" stroke="currentColor" stroke-width="1.15"/><rect x="1.8" y="3.8" width="6.5" height="6.5" rx="1.2" stroke="currentColor" stroke-width="1.15"/>'
        : '<rect x="2" y="2" width="8" height="8" rx="1.4" stroke="currentColor" stroke-width="1.15"/>';
    }
    $('winMax').title = isMax ? t().winRestore : t().winMaximize;
  }

  // ---- Sparkline Chart ----
  function drawSpeedChart() {
    const canvas = $('speedCanvas');
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth || 190;
    const h = canvas.clientHeight || 58;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const isLight = state.resolvedTheme === 'light';
    ctx.strokeStyle = isLight ? 'rgba(15,23,42,0.07)' : 'rgba(255,255,255,0.045)';
    ctx.lineWidth = 1;
    for (let i = 1; i <= 2; i++) {
      const y = (h / 3) * i;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const maxVal = Math.max(10240, ...state.dlHistory, ...state.ulHistory) * 1.15;
    const n = state.dlHistory.length;
    const stepX = w / (n - 1);

    function drawSeries(arr, color, fillTop, fillBottom) {
      ctx.beginPath();
      arr.forEach((v, i) => {
        const x = i * stepX;
        const y = h - 3 - Math.min(1, v / maxVal) * (h - 9);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.75;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.stroke();

      if (fillTop) {
        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        ctx.closePath();
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, fillTop);
        grad.addColorStop(1, fillBottom);
        ctx.fillStyle = grad;
        ctx.fill();
      }
    }

    if (isLight) {
      drawSeries(state.ulHistory, 'rgba(2, 132, 199, 0.85)', null, null);
      drawSeries(state.dlHistory, '#059669', 'rgba(5, 150, 105, 0.22)', 'rgba(5, 150, 105, 0.0)');
    } else {
      drawSeries(state.ulHistory, 'rgba(90, 169, 255, 0.85)', null, null);
      drawSeries(state.dlHistory, '#1ed6a4', 'rgba(30, 214, 164, 0.28)', 'rgba(30, 214, 164, 0.0)');
    }
  }

  // ---- Filtering & Sorting ----
  function matchesFilter(item, f) {
    if (f === 'all') return true;
    if (f === 'downloading') return item.state === 'downloading' || item.state === 'metadata' || item.state === 'checking';
    if (f === 'seeding') return item.state === 'seeding';
    if (f === 'active') return item.dl_speed > 0 || item.ul_speed > 0 || item.state === 'downloading' || item.state === 'checking' || item.state === 'metadata';
    if (f === 'paused') return item.state === 'paused' || item.state === 'queued';
    if (f === 'completed') return item.progress >= 0.9999 && item.state !== 'error';
    if (f === 'error') return item.state === 'error';
    return true;
  }

  function updateCounts() {
    const counts = { all: state.torrents.length, downloading: 0, seeding: 0, active: 0, paused: 0, completed: 0, error: 0 };
    for (const item of state.torrents) {
      if (matchesFilter(item, 'downloading')) counts.downloading++;
      if (matchesFilter(item, 'seeding')) counts.seeding++;
      if (matchesFilter(item, 'active')) counts.active++;
      if (matchesFilter(item, 'paused')) counts.paused++;
      if (matchesFilter(item, 'completed')) counts.completed++;
      if (matchesFilter(item, 'error')) counts.error++;
    }
    document.querySelectorAll('[data-count]').forEach((el) => {
      const k = el.getAttribute('data-count');
      el.textContent = counts[k] ?? 0;
    });
  }

  function getVisibleTorrents() {
    const q = state.search.trim().toLowerCase();
    let list = state.torrents.filter((item) => {
      if (!matchesFilter(item, state.filter)) return false;
      if (q && !item.name.toLowerCase().includes(q)) return false;
      return true;
    });
    list = [...list];
    switch (state.sort) {
      case 'name_asc': list.sort((a, b) => a.name.localeCompare(b.name, t().locale)); break;
      case 'progress_desc': list.sort((a, b) => b.progress - a.progress); break;
      case 'speed_desc': list.sort((a, b) => (b.dl_speed + b.ul_speed) - (a.dl_speed + a.ul_speed)); break;
      case 'size_desc': list.sort((a, b) => b.total_size - a.total_size); break;
      default: list.sort((a, b) => b.added_at - a.added_at);
    }
    return list;
  }

  function iconForState(item) {
    if (item.state === 'error') {
      return '<svg viewBox="0 0 20 20" fill="none"><path d="M10 3.5 17 16H3l7-12.5Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M10 8v3.5M10 13.7v.1" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
    }
    if (item.state === 'paused') {
      return '<svg viewBox="0 0 20 20" fill="none"><rect x="5.5" y="4.5" width="3" height="11" rx="1" fill="currentColor"/><rect x="11.5" y="4.5" width="3" height="11" rx="1" fill="currentColor"/></svg>';
    }
    if (item.state === 'seeding' || item.state === 'completed') {
      return '<svg viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="6.5" stroke="currentColor" stroke-width="1.7"/><path d="m7.2 10.2 1.9 1.9 3.8-4.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    }
    return '<svg viewBox="0 0 20 20" fill="none"><path d="M10 3.5v10m0 0-3.5-3.5M10 13.5l3.5-3.5M4 16.5h12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  function renderList() {
    const L = t();
    updateCounts();
    const listEl = $('torrentList');
    const emptyEl = $('emptyState');
    const visible = getVisibleTorrents();

    if (state.torrents.length === 0) {
      listEl.innerHTML = '';
      emptyEl.classList.remove('hidden');
      return;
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
      const isSelected = item.id === state.selectedId;
      const stateClass = item.state || 'downloading';
      const stateLabel = L.state[item.state] || item.state;

      const metaParts = [];
      if (item.total_size > 0) {
        metaParts.push(`<span>${fmtBytes(item.done_size)} / ${fmtBytes(item.total_size)} (${pctStr})</span>`);
      } else {
        metaParts.push(`<span>${escapeHtml(L.waitingMeta)}</span>`);
      }
      if (item.state === 'error' && item.error) {
        metaParts.push(`<span class="err-msg">${escapeHtml(item.error)}</span>`);
      } else {
        if (item.dl_speed > 0 || item.state === 'downloading') {
          metaParts.push(`<span class="dl">↓ ${fmtSpeed(item.dl_speed)}</span>`);
        }
        if (item.ul_speed > 0 || item.state === 'seeding') {
          metaParts.push(`<span class="ul">↑ ${fmtSpeed(item.ul_speed)}</span>`);
        }
        if (item.state === 'downloading' && item.eta >= 0) {
          metaParts.push(`<span>${escapeHtml(L.etaLeft(fmtEta(item.eta)))}</span>`);
        }
        metaParts.push(`<span>${escapeHtml(L.seedsPeers(item.num_seeds, item.num_peers))}</span>`);
      }

      const toggleTitle = isPaused ? L.resume : L.pause;
      const toggleIcon = isPaused
        ? '<svg viewBox="0 0 20 20" fill="none"><path d="M6.2 4.5 15.5 10l-9.3 5.5v-11Z" fill="currentColor"/></svg>'
        : '<svg viewBox="0 0 20 20" fill="none"><rect x="5.3" y="4.5" width="3.2" height="11" rx="1" fill="currentColor"/><rect x="11.5" y="4.5" width="3.2" height="11" rx="1" fill="currentColor"/></svg>';

      return `
        <article class="torrent-card ${isSelected ? 'selected' : ''}" data-id="${escapeHtml(item.id)}">
          <div class="t-icon ${stateClass}">${iconForState(item)}</div>
          <div class="t-main">
            <div class="t-top">
              <div class="t-name" title="${escapeHtml(item.name)}">${escapeHtml(item.name)}</div>
              <span class="status-pill ${stateClass}">${escapeHtml(stateLabel)}</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill ${stateClass}" style="width:${pct.toFixed(2)}%"></div>
            </div>
            <div class="t-meta">
              ${metaParts.join('<span class="sep"></span>')}
            </div>
          </div>
          <div class="t-actions">
            <button class="act-btn" data-act="toggle" data-id="${escapeHtml(item.id)}" title="${escapeHtml(toggleTitle)}">${toggleIcon}</button>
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
    const segs = [];
    let cur = pieces[0] ? 1 : 0;
    let count = 1;
    for (let i = 1; i < pieces.length; i++) {
      const v = pieces[i] ? 1 : 0;
      if (v === cur) count++;
      else {
        segs.push([cur, count]);
        cur = v;
        count = 1;
      }
    }
    segs.push([cur, count]);
    return `<div class="piece-bar" title="${escapeHtml(t().piecesTitle)}">${segs
      .map(([v, c]) => `<span class="piece-seg ${v ? '' : 'empty'}" style="flex:${c}"></span>`)
      .join('')}</div>`;
  }

  function renderInspector() {
    const L = t();
    const inspector = $('inspector');
    if (!state.selectedId) {
      inspector.classList.add('hidden');
      return;
    }
    const item = state.torrents.find((x) => x.id === state.selectedId);
    if (!item) {
      state.selectedId = null;
      inspector.classList.add('hidden');
      return;
    }
    inspector.classList.remove('hidden');
    $('inspectorTitle').textContent = item.name;

    const d = state.details && state.details.id === item.id ? state.details : null;
    $('inspectorFilesCount').textContent = d ? d.files.length : (item.num_files || 0);

    const isPaused = item.state === 'paused';
    const piecesKey = d && d.pieces ? d.pieces.join('') : '';
    const overviewSig = [
      state.lang, item.id, item.done_size, item.total_size, item.total_uploaded, item.ratio,
      item.num_seeds, item.total_seeds, item.num_peers, item.total_peers,
      item.added_at, item.save_path, isPaused, item.sequential, piecesKey,
    ].join('|');

    if (overviewSig !== state.lastInspectorOverviewSig) {
      state.lastInspectorOverviewSig = overviewSig;
      $('tab-overview').innerHTML = `
        <div class="overview-grid">
          <div class="kv">
            <div class="kv-label">${escapeHtml(L.ovDownloaded)}</div>
            <div class="kv-val">${fmtBytes(item.done_size)} / ${fmtBytes(item.total_size)}</div>
          </div>
          <div class="kv">
            <div class="kv-label">${escapeHtml(L.ovUploaded)}</div>
            <div class="kv-val">${fmtBytes(item.total_uploaded)} · ${(item.ratio || 0).toFixed(2)}</div>
          </div>
          <div class="kv">
            <div class="kv-label">${escapeHtml(L.ovSeedsPeers)}</div>
            <div class="kv-val">${item.num_seeds} (${item.total_seeds}) / ${item.num_peers} (${item.total_peers})</div>
          </div>
          <div class="kv">
            <div class="kv-label">${escapeHtml(L.ovAdded)}</div>
            <div class="kv-val">${fmtDate(item.added_at)}</div>
          </div>
          <div class="kv span-2 kv-clickable" data-action="open-folder" title="${escapeHtml(L.ovSavePathTitle)}">
            <div class="kv-label">${escapeHtml(L.ovSavePath)}</div>
            <div class="kv-val">${escapeHtml(item.save_path)}</div>
          </div>
          <div class="kv span-2 kv-clickable" data-action="copy-hash" data-hash="${escapeHtml(item.id)}" title="${escapeHtml(L.ovHashTitle)}">
            <div class="kv-label">${escapeHtml(L.ovHash)}</div>
            <div class="kv-val" style="font-family:var(--mono);font-size:11.5px;">${escapeHtml(item.id)}</div>
          </div>
        </div>
        ${d && d.pieces ? renderPiecesBar(d.pieces) : ''}
        <div class="overview-actions">
          <button class="btn btn-secondary btn-sm" data-action="toggle-sel">${escapeHtml(isPaused ? L.resume : L.pause)}</button>
          <button class="btn btn-secondary btn-sm" data-action="open-folder">${escapeHtml(L.openFolder)}</button>
          <button class="btn btn-secondary btn-sm" data-action="recheck">${escapeHtml(L.recheck)}</button>
          <button class="btn btn-secondary btn-sm" data-action="seq">${escapeHtml(item.sequential ? L.seqOn : L.seqOff)}</button>
        </div>
      `;
    }

    if (!d) {
      if (state.lastInspectorDetailsSig !== `loading:${state.lang}:${item.id}`) {
        state.lastInspectorDetailsSig = `loading:${state.lang}:${item.id}`;
        $('tab-files').innerHTML = `<div class="empty-sub">${escapeHtml(L.loadingFiles)}</div>`;
        $('tab-trackers').innerHTML = `<div class="empty-sub">${escapeHtml(L.loadingTrackers)}</div>`;
        $('tab-peers').innerHTML = `<div class="empty-sub">${escapeHtml(L.loadingPeers)}</div>`;
      }
      return;
    }

    const detailsSig = JSON.stringify([state.lang, d.id, d.files, d.trackers, d.peers]);
    if (detailsSig === state.lastInspectorDetailsSig) return;
    state.lastInspectorDetailsSig = detailsSig;
    const bodyEl = document.querySelector('.inspector-body');
    const savedScroll = bodyEl ? bodyEl.scrollTop : 0;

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
        <table class="data-table">
          <thead><tr><th style="width:28px"></th><th>${escapeHtml(L.colFile)}</th><th>${escapeHtml(L.colSize)}</th><th>${escapeHtml(L.colProgress)}</th></tr></thead>
          <tbody>
            ${d.files.map((f) => {
              const p = Math.max(0, Math.min(100, f.progress * 100));
              const checked = f.priority > 0 ? 'checked' : '';
              return `
                <tr>
                  <td><input type="checkbox" data-file-idx="${f.index}" ${checked} style="accent-color:var(--accent);cursor:pointer;" /></td>
                  <td class="file-name-cell" title="${escapeHtml(f.path)}">${escapeHtml(f.path)}</td>
                  <td>${fmtBytes(f.size)}</td>
                  <td><span class="mini-progress"><span style="width:${p.toFixed(1)}%"></span></span>${p.toFixed(1)}%</td>
                </tr>`;
            }).join('')}
          </tbody>
        </table>`;
    }

    if (!d.trackers.length) {
      $('tab-trackers').innerHTML = `<div class="empty-sub">${escapeHtml(L.noTrackers)}</div>`;
    } else {
      $('tab-trackers').innerHTML = `
        <table class="data-table">
          <thead><tr><th>${escapeHtml(L.colTracker)}</th><th>${escapeHtml(L.colStatus)}</th><th>${escapeHtml(L.colTier)}</th></tr></thead>
          <tbody>
            ${d.trackers.map((tr) => `
              <tr>
                <td class="file-name-cell" title="${escapeHtml(tr.url)}">${escapeHtml(tr.url)}</td>
                <td>${escapeHtml(tr.message || (tr.verified ? L.trackerOk : L.trackerConn))}</td>
                <td>${tr.tier}</td>
              </tr>`).join('')}
          </tbody>
        </table>`;
    }

    if (!d.peers.length) {
      $('tab-peers').innerHTML = `<div class="empty-sub">${escapeHtml(L.noPeers)}</div>`;
    } else {
      $('tab-peers').innerHTML = `
        <table class="data-table">
          <thead><tr><th>IP</th><th>${escapeHtml(L.colClient)}</th><th>${escapeHtml(L.colProgress)}</th><th>${escapeHtml(L.colDl)}</th><th>${escapeHtml(L.colUl)}</th></tr></thead>
          <tbody>
            ${d.peers.map((p) => `
              <tr>
                <td style="font-family:var(--mono);font-size:11.5px;">${escapeHtml(p.ip)}</td>
                <td>${escapeHtml(p.client || '—')}</td>
                <td>${(p.progress * 100).toFixed(0)}%</td>
                <td style="color:var(--accent)">${fmtSpeed(p.dl_speed)}</td>
                <td style="color:var(--blue)">${fmtSpeed(p.ul_speed)}</td>
              </tr>`).join('')}
          </tbody>
        </table>`;
    }
    if (bodyEl) bodyEl.scrollTop = savedScroll;
  }

  // ---- Polling ----
  async function poll() {
    const a = api();
    if (!a) return;
    try {
      const snap = await a.get_snapshot();
      if (!snap) return;

      const L = t();
      for (const item of snap.torrents) {
        const prev = state.prevStates.get(item.id);
        if (prev && prev !== 'completed' && prev !== 'seeding' && (item.state === 'completed' || item.state === 'seeding') && item.progress >= 0.9999) {
          if (prev === 'checking' && (item.all_time_download || 0) === 0) {
            toast(L.tVerifiedExisting(item.name));
          } else {
            toast(L.tCompleted(item.name));
          }
        }
        state.prevStates.set(item.id, item.state);
      }

      state.torrents = snap.torrents;
      state.stats = snap.stats;

      $('globalDlSpeed').textContent = fmtSpeed(snap.stats.dl_speed);
      $('globalUlSpeed').textContent = fmtSpeed(snap.stats.ul_speed);
      $('dhtStatus').textContent = snap.stats.dht_enabled
        ? L.dhtNodes(snap.stats.dht_nodes)
        : L.dhtOff;
      $('diskFree').textContent = L.freeDisk(fmtBytes(snap.stats.disk_free));
      const hasLimit = (snap.stats.dl_limit > 0 || snap.stats.ul_limit > 0);
      $('limitBadge').classList.toggle('hidden', !hasLimit);

      state.dlHistory.push(snap.stats.dl_speed || 0);
      state.dlHistory.shift();
      state.ulHistory.push(snap.stats.ul_speed || 0);
      state.ulHistory.shift();

      drawSpeedChart();
      renderList();
      if (state.selectedId) renderInspector();
    } catch (err) {
      console.error('poll error:', err);
    }
  }

  async function pollDetails() {
    const a = api();
    if (!a || !state.selectedId) return;
    try {
      const d = await a.get_torrent_details(state.selectedId);
      if (d && state.selectedId === d.id) {
        state.details = d;
        renderInspector();
      }
    } catch (err) {
      console.error('details error:', err);
    }
  }

  // ---- Updates ----
  function resetUpdateButtons() {
    $('btnDownloadUpdate').classList.add('hidden');
    $('btnApplyUpdate').classList.add('hidden');
    $('updateProgressWrap').classList.add('hidden');
    $('updateNotes').classList.add('hidden');
  }

  function updateBannerVisibility() {
    const banner = $('updateBanner');
    if (state.availableUpdate && state.bannerDismissedVersion !== state.availableUpdate.latest_version) {
      $('updateBannerText').textContent = t().bannerUpdateText(state.availableUpdate.latest_version);
      banner.classList.remove('hidden');
      $('settingsNavUpdateDot')?.classList.remove('hidden');
    } else {
      banner.classList.add('hidden');
    }
    $('settingsNavUpdateDot')?.classList.toggle('hidden', !state.availableUpdate);
  }

  function setSettingsSection(sec) {
    state.settingsSection = sec;
    document.querySelectorAll('#settingsNav .snav-item').forEach((b) => {
      b.classList.toggle('active', b.dataset.sec === sec);
    });
    document.querySelectorAll('.s-section').forEach((p) => {
      p.classList.toggle('active', p.dataset.secPane === sec);
    });
  }

  function setSettingsDirty(dirty) {
    state.settingsDirty = !!dirty;
    $('unsavedPill').classList.toggle('hidden', !dirty);
    $('btnRevertSettings').classList.toggle('hidden', !dirty);
  }

  function showTorrentsView() {
    state.view = 'torrents';
    $('settingsView').classList.add('hidden');
    $('torrentsView').classList.remove('hidden');
    $('btnSettings').classList.remove('active');
    document.querySelectorAll('#filterNav .nav-item').forEach((n) => {
      n.classList.toggle('active', n.dataset.filter === state.filter);
    });
    // Revert unsaved live preview of theme/lang if leaving without saving
    if (state.settingsDirty && state.settings) {
      if (state.settings.language !== state.lang) applyLanguage(state.settings.language);
      if ((state.settings.theme || 'auto') !== state.themePref) applyTheme(state.settings.theme || 'auto');
      setSettingsDirty(false);
    }
  }

  async function openUpdatesSection() {
    await openSettingsView('updates');
  }

  async function checkUpdates({ silent = false, sourceOverride = '' } = {}) {
    const a = api();
    if (!a) return;
    const L = t();
    const src = sourceOverride !== '' ? sourceOverride : ($('setUpdateUrl')?.value || '').trim();
    if (!silent) {
      resetUpdateButtons();
      $('updateStatusText').textContent = L.updateChecking;
      $('btnCheckUpdates').disabled = true;
    }
    try {
      const res = await a.check_for_updates(src);
      if (res.status === 'unconfigured') {
        if (!silent) $('updateStatusText').textContent = L.updateUnconfigured;
      } else if (res.status === 'up_to_date') {
        state.availableUpdate = null;
        $('updateDot').classList.add('hidden');
        updateBannerVisibility();
        if (!silent) $('updateStatusText').textContent = L.updateUpToDate(res.current_version || state.appVersion);
      } else if (res.status === 'available') {
        state.availableUpdate = res;
        $('updateDot').classList.remove('hidden');
        updateBannerVisibility();
        if (silent) {
          if (state.lastToastedVersion !== res.latest_version) {
            state.lastToastedVersion = res.latest_version;
            toast(L.tUpdateToast(res.latest_version), 'info', {
              duration: 6500,
              onClick: openUpdatesSection,
            });
          }
        } else {
          if (res.download_url) {
            $('updateStatusText').textContent = L.updateAvailable(res.latest_version);
            $('btnDownloadUpdate').classList.remove('hidden');
          } else {
            $('updateStatusText').textContent = L.updateAvailableNoExe(res.latest_version);
          }
          if (res.notes) {
            $('updateNotes').textContent = res.notes;
            $('updateNotes').classList.remove('hidden');
          }
        }
      } else if (res.status === 'error') {
        if (!silent) {
          $('updateStatusText').textContent = res.error === 'invalid_url'
            ? L.updateInvalidUrl
            : L.updateError(res.error || 'unknown');
        }
      }
    } catch (err) {
      if (!silent) $('updateStatusText').textContent = L.updateError(String(err));
    } finally {
      if (!silent) $('btnCheckUpdates').disabled = false;
    }
  }

  function startUpdateProgressPoll() {
    clearInterval(state.updatePollTimer);
    state.updatePollTimer = setInterval(async () => {
      const a = api();
      if (!a) return;
      const L = t();
      const st = await a.get_update_download_state();
      if (st.status === 'downloading') {
        const pct = Math.round((st.progress || 0) * 100);
        $('updateProgressWrap').classList.remove('hidden');
        $('updateProgressFill').style.width = `${pct}%`;
        $('updateStatusText').textContent = L.updateDownloading(pct);
      } else if (st.status === 'ready') {
        clearInterval(state.updatePollTimer);
        $('updateProgressFill').style.width = '100%';
        $('updateStatusText').textContent = L.updateReady;
        $('btnDownloadUpdate').classList.add('hidden');
        $('btnApplyUpdate').classList.remove('hidden');
      } else if (st.status === 'error') {
        clearInterval(state.updatePollTimer);
        $('updateProgressWrap').classList.add('hidden');
        $('updateStatusText').textContent = L.updateError(st.error || 'download failed');
        $('btnDownloadUpdate').disabled = false;
      }
    }, 350);
  }

  // ---- Add Torrent Modal ----
  function renderAddFiles() {
    if (!state.pendingAdd) return;
    const L = t();
    const files = state.pendingAdd.info.files || [];
    const q = $('addFileSearch').value.trim().toLowerCase();
    const listEl = $('addFilesList');
    let selCount = 0;
    let selBytes = 0;
    for (const f of files) {
      if (f._checked) { selCount++; selBytes += f.size; }
    }
    $('addSelectedSummary').textContent = L.filesSelected(selCount, files.length, fmtBytes(selBytes));

    const filtered = q ? files.filter((f) => f.path.toLowerCase().includes(q)) : files;
    listEl.innerHTML = filtered.map((f) => `
      <label class="add-file-row">
        <input type="checkbox" data-add-idx="${f.index}" ${f._checked ? 'checked' : ''} style="accent-color:var(--accent);" />
        <span class="add-file-path" title="${escapeHtml(f.path)}">${escapeHtml(f.path)}</span>
        <span class="add-file-size">${fmtBytes(f.size)}</span>
      </label>`).join('');
  }

  async function updateAddDiskHint(path) {
    const a = api();
    if (!a || !path) return;
    try {
      const free = await a.get_free_space(path);
      $('addDiskHint').textContent = free >= 0 ? t().diskFreeHint(fmtBytes(free)) : '';
    } catch {
      $('addDiskHint').textContent = '';
    }
  }

  function showAddModal(payload) {
    const info = payload.info;
    info.files.forEach((f) => { f._checked = true; });
    state.pendingAdd = payload;
    $('addTorrentName').textContent = info.name;
    $('addMetaSub').textContent = t().addMetaSub(info.files.length, fmtBytes(info.total_size), info.info_hash.slice(0, 12));
    $('addSavePath').value = payload.default_save_path || '';
    $('addFileSearch').value = '';
    $('addStartNow').checked = true;
    $('addSequential').checked = false;
    renderAddFiles();
    updateAddDiskHint($('addSavePath').value);
    openModal('addModal');
  }

  async function openTorrentDialog() {
    const a = api();
    if (!a) return;
    const res = await a.pick_and_inspect_torrent();
    if (!res) return;
    if (res.error) {
      toast(res.error, 'error');
      return;
    }
    showAddModal(res);
  }

  async function handleDroppedFile(file) {
    const a = api();
    if (!a) return;
    const L = t();
    if (!file.name.toLowerCase().endsWith('.torrent')) {
      toast(L.tOnlyTorrent, 'warn');
      return;
    }
    try {
      const buf = await file.arrayBuffer();
      const bytes = new Uint8Array(buf);
      let binary = '';
      const chunk = 0x8000;
      for (let i = 0; i < bytes.length; i += chunk) {
        binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
      }
      const b64 = btoa(binary);
      const res = await a.inspect_torrent_bytes(file.name, b64);
      if (res.error) {
        toast(res.error, 'error');
        return;
      }
      showAddModal(res);
    } catch (err) {
      toast(L.tReadFail(err), 'error');
    }
  }

  async function openMagnetModal(prefill = '') {
    const a = api();
    if (!a) return;
    const s = await a.get_settings();
    $('magnetSavePath').value = s.save_path || '';
    let value = prefill;
    if (!value) {
      try {
        const clip = (await navigator.clipboard.readText() || '').trim();
        if (clip.toLowerCase().startsWith('magnet:?')) value = clip;
      } catch {}
    }
    $('magnetInput').value = value;
    $('magnetStartNow').checked = true;
    $('magnetSequential').checked = false;
    openModal('magnetModal');
    setTimeout(() => $('magnetInput').focus(), 40);
  }

  function populateSettingsFields(s) {
    const lang = s.language === 'ru' ? 'ru' : 'en';
    const themePref = (s.theme === 'light' || s.theme === 'dark') ? s.theme : 'auto';
    setSelectValue('langSelectWrap', lang);
    setSelectValue('themeSelectWrap', themePref);
    setSelectValue('encSelectWrap', s.encryption || 'enabled');
    $('setSavePath').value = s.save_path || '';
    $('setDlLimit').value = s.dl_limit_kbps || 0;
    $('setUlLimit').value = s.ul_limit_kbps || 0;
    $('setMaxActive').value = s.max_active_downloads || 5;
    $('setMaxConns').value = s.max_connections || 200;
    $('setPort').value = s.listen_port || 0;
    $('setDht').checked = !!s.enable_dht;
    $('setPex').checked = !!s.enable_pex;
    $('setLsd').checked = !!s.enable_lsd;
    $('setStopOnComplete').checked = !!s.stop_on_complete;
    $('setAutoUpdate').checked = s.auto_check_updates !== false;
    $('setUpdateUrl').value = s.update_url || '';
    setSettingsDirty(false);
  }

  async function openSettingsView(section = null) {
    const a = api();
    if (!a) return;
    const s = await a.get_settings();
    state.settings = s;
    state.isAssociated = await a.is_associated();
    populateSettingsFields(s);
    applyLanguage(s.language === 'ru' ? 'ru' : 'en');
    applyTheme((s.theme === 'light' || s.theme === 'dark') ? s.theme : 'auto');

    resetUpdateButtons();
    if (state.availableUpdate) {
      const L = t();
      $('updateStatusText').textContent = state.availableUpdate.download_url
        ? L.updateAvailable(state.availableUpdate.latest_version)
        : L.updateAvailableNoExe(state.availableUpdate.latest_version);
      if (state.availableUpdate.download_url) $('btnDownloadUpdate').classList.remove('hidden');
      if (state.availableUpdate.notes) {
        $('updateNotes').textContent = state.availableUpdate.notes;
        $('updateNotes').classList.remove('hidden');
      }
    } else {
      $('updateStatusText').textContent = t().updateIdle;
    }

    state.view = 'settings';
    document.querySelectorAll('#filterNav .nav-item').forEach((n) => n.classList.remove('active'));
    $('btnSettings').classList.add('active');
    $('torrentsView').classList.add('hidden');
    $('settingsView').classList.remove('hidden');
    setSettingsSection(section || state.settingsSection || 'general');
  }

  // ---- Incoming files from CLI / second instance ----
  window.__ringTorrentOpenPayload = (payload) => {
    if (!payload) return;
    if (payload.type === 'torrent') {
      showAddModal(payload);
    } else if (payload.type === 'magnet') {
      openMagnetModal(payload.uri || '');
    } else if (payload.error) {
      toast(payload.error, 'error');
    }
  };

  // ---- Event Wiring ----
  function wireEvents() {
    // Custom titlebar controls
    $('winMin').addEventListener('click', () => api()?.win_minimize());
    $('winMax').addEventListener('click', async () => {
      const r = await api()?.win_toggle_maximize();
      if (r) updateMaximizeIcon(r.maximized);
    });
    $('winClose').addEventListener('click', () => api()?.win_close());
    $('titlebarDrag').addEventListener('dblclick', async () => {
      const r = await api()?.win_toggle_maximize();
      if (r) updateMaximizeIcon(r.maximized);
    });

    // Mount custom dropdowns
    mountSelect('sortSelectWrap', () => {
      const L = t();
      return [
        { value: 'added_desc', label: L.sortNewest },
        { value: 'name_asc', label: L.sortName },
        { value: 'progress_desc', label: L.sortProgress },
        { value: 'speed_desc', label: L.sortSpeed },
        { value: 'size_desc', label: L.sortSize },
      ];
    }, (val) => {
      state.sort = val;
      renderList();
    });

    mountSelect('langSelectWrap', () => [
      { value: 'en', label: 'English' },
      { value: 'ru', label: 'Русский' },
    ], (val) => {
      setSettingsDirty(true);
      applyLanguage(val);
    });

    mountSelect('themeSelectWrap', () => {
      const L = t();
      return [
        { value: 'auto', label: L.themeAuto },
        { value: 'dark', label: L.themeDark },
        { value: 'light', label: L.themeLight },
      ];
    }, (val) => {
      setSettingsDirty(true);
      applyTheme(val);
    });

    mountSelect('encSelectWrap', () => {
      const L = t();
      return [
        { value: 'enabled', label: L.encEnabled },
        { value: 'forced', label: L.encForced },
        { value: 'disabled', label: L.encDisabled },
      ];
    }, () => {
      setSettingsDirty(true);
    });

    document.addEventListener('click', () => closeAllSelects());

    $('btnAddTorrent').addEventListener('click', openTorrentDialog);
    $('btnEmptyOpen').addEventListener('click', openTorrentDialog);
    $('btnAddMagnet').addEventListener('click', () => openMagnetModal());
    $('btnEmptyMagnet').addEventListener('click', () => openMagnetModal());
    $('btnSettings').addEventListener('click', () => {
      if (state.view === 'settings') showTorrentsView();
      else openSettingsView();
    });
    $('btnSettingsBack').addEventListener('click', showTorrentsView);
    $('settingsNav').addEventListener('click', (e) => {
      const btn = e.target.closest('.snav-item');
      if (btn && btn.dataset.sec) setSettingsSection(btn.dataset.sec);
    });
    $('btnRevertSettings').addEventListener('click', () => {
      if (!state.settings) return;
      populateSettingsFields(state.settings);
      applyLanguage(state.settings.language === 'ru' ? 'ru' : 'en');
      applyTheme(state.settings.theme || 'auto');
    });
    $('settingsContent').addEventListener('input', () => setSettingsDirty(true));
    $('settingsContent').addEventListener('change', () => setSettingsDirty(true));

    $('btnBannerOpenUpdate').addEventListener('click', openUpdatesSection);
    $('btnBannerDismiss').addEventListener('click', () => {
      if (state.availableUpdate) {
        state.bannerDismissedVersion = state.availableUpdate.latest_version;
      }
      updateBannerVisibility();
    });

    // Filters (also return to torrents view if inside Settings)
    $('filterNav').addEventListener('click', (e) => {
      const btn = e.target.closest('.nav-item');
      if (!btn || !btn.dataset.filter) return;
      state.filter = btn.dataset.filter;
      if (state.view === 'settings') {
        showTorrentsView();
      } else {
        document.querySelectorAll('#filterNav .nav-item').forEach((n) => n.classList.remove('active'));
        btn.classList.add('active');
      }
      renderList();
    });

    // Search
    $('searchInput').addEventListener('input', (e) => {
      state.search = e.target.value;
      $('searchClear').classList.toggle('hidden', !state.search);
      renderList();
    });
    $('searchClear').addEventListener('click', () => {
      $('searchInput').value = '';
      state.search = '';
      $('searchClear').classList.add('hidden');
      renderList();
    });

    // Global toolbar actions
    $('btnResumeAll').addEventListener('click', async () => {
      await api()?.resume_all();
      toast(t().tResumedAll);
      poll();
    });
    $('btnPauseAll').addEventListener('click', async () => {
      await api()?.pause_all();
      toast(t().tPausedAll);
      poll();
    });

    // List interactions
    $('torrentList').addEventListener('click', async (e) => {
      const actBtn = e.target.closest('[data-act]');
      if (actBtn) {
        e.stopPropagation();
        const id = actBtn.dataset.id;
        const act = actBtn.dataset.act;
        if (act === 'toggle') {
          await api()?.toggle_pause(id);
          poll();
        } else if (act === 'folder') {
          const r = await api()?.open_folder(id);
          if (r && r.error) toast(r.error, 'error');
        } else if (act === 'remove') {
          const item = state.torrents.find((x) => x.id === id);
          if (!item) return;
          state.removeId = id;
          $('removeName').textContent = item.name;
          $('removeDeleteFiles').checked = false;
          openModal('removeModal');
        }
        return;
      }
      const card = e.target.closest('.torrent-card');
      if (card) {
        state.selectedId = card.dataset.id;
        state.details = null;
        state.lastInspectorOverviewSig = '';
        state.lastInspectorDetailsSig = '';
        renderList();
        renderInspector();
        pollDetails();
      }
    });

    // Inspector tabs
    document.querySelector('.inspector-tabs').addEventListener('click', (e) => {
      const btn = e.target.closest('.tab-btn');
      if (!btn) return;
      state.activeTab = btn.dataset.tab;
      document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
      document.querySelectorAll('.tab-pane').forEach((p) => p.classList.toggle('active', p.id === `tab-${state.activeTab}`));
    });

    $('btnCloseInspector').addEventListener('click', () => {
      state.selectedId = null;
      state.details = null;
      renderList();
      renderInspector();
    });

    $('inspector').addEventListener('click', async (e) => {
      const el = e.target.closest('[data-action]');
      if (!el || !state.selectedId) return;
      const action = el.dataset.action;
      const L = t();
      if (action === 'toggle-sel') {
        await api()?.toggle_pause(state.selectedId);
        poll();
      } else if (action === 'open-folder') {
        const r = await api()?.open_folder(state.selectedId);
        if (r && r.error) toast(r.error, 'error');
      } else if (action === 'recheck') {
        await api()?.recheck_torrent(state.selectedId);
        toast(L.tRecheck);
        poll();
      } else if (action === 'seq') {
        const item = state.torrents.find((x) => x.id === state.selectedId);
        if (!item) return;
        await api()?.set_sequential(state.selectedId, !item.sequential);
        toast(!item.sequential ? L.tSeqOn : L.tSeqOff);
        poll();
      } else if (action === 'copy-hash') {
        const h = el.dataset.hash || state.selectedId;
        try {
          await navigator.clipboard.writeText(h);
          toast(L.tCopied);
        } catch {
          toast(L.tCopyFail, 'warn');
        }
      } else if (action === 'files-all' || action === 'files-none') {
        if (!state.details || !state.details.files.length) return;
        const prio = action === 'files-all' ? 4 : 0;
        const priorities = state.details.files.map(() => prio);
        await api()?.set_file_priorities(state.selectedId, priorities);
        pollDetails();
      }
    });

    $('tab-files').addEventListener('change', async (e) => {
      const cb = e.target;
      if (!cb.matches('input[data-file-idx]') || !state.selectedId || !state.details) return;
      const idx = Number(cb.dataset.fileIdx);
      const priorities = state.details.files.map((f) => (f.index === idx ? (cb.checked ? 4 : 0) : f.priority));
      await api()?.set_file_priorities(state.selectedId, priorities);
      pollDetails();
    });

    // Modal close buttons
    document.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.dataset.close));
    });
    document.querySelectorAll('.modal-backdrop').forEach((bd) => {
      bd.addEventListener('click', (e) => {
        if (e.target === bd) closeModal(bd.id);
      });
    });

    // Add Torrent modal events
    $('addFileSearch').addEventListener('input', renderAddFiles);
    $('addFilesList').addEventListener('change', (e) => {
      const cb = e.target;
      if (!cb.matches('input[data-add-idx]') || !state.pendingAdd) return;
      const idx = Number(cb.dataset.addIdx);
      const f = state.pendingAdd.info.files.find((x) => x.index === idx);
      if (f) f._checked = cb.checked;
      renderAddFiles();
    });
    $('btnAddSelectAll').addEventListener('click', () => {
      if (!state.pendingAdd) return;
      state.pendingAdd.info.files.forEach((f) => { f._checked = true; });
      renderAddFiles();
    });
    $('btnAddSelectNone').addEventListener('click', () => {
      if (!state.pendingAdd) return;
      state.pendingAdd.info.files.forEach((f) => { f._checked = false; });
      renderAddFiles();
    });
    $('btnAddBrowse').addEventListener('click', async () => {
      const dir = await api()?.pick_folder($('addSavePath').value);
      if (dir) {
        $('addSavePath').value = dir;
        updateAddDiskHint(dir);
      }
    });
    $('btnConfirmAdd').addEventListener('click', async () => {
      if (!state.pendingAdd) return;
      const L = t();
      const selected = state.pendingAdd.info.files.filter((f) => f._checked).map((f) => f.index);
      if (selected.length === 0) {
        toast(L.tPickOneFile, 'warn');
        return;
      }
      const res = await api()?.add_torrent({
        token: state.pendingAdd.token,
        save_path: $('addSavePath').value.trim(),
        selected_indices: selected,
        start_now: $('addStartNow').checked,
        sequential: $('addSequential').checked,
      });
      if (res && res.error) {
        toast(res.error, 'error');
        return;
      }
      closeModal('addModal');
      toast(L.tAdded);
      if (res && res.id) state.selectedId = res.id;
      poll();
      pollDetails();
    });

    // Magnet modal events
    $('btnMagnetBrowse').addEventListener('click', async () => {
      const dir = await api()?.pick_folder($('magnetSavePath').value);
      if (dir) $('magnetSavePath').value = dir;
    });
    $('btnConfirmMagnet').addEventListener('click', async () => {
      const L = t();
      const uri = $('magnetInput').value.trim();
      if (!uri.toLowerCase().startsWith('magnet:?')) {
        toast(L.tInvalidMagnet, 'warn');
        return;
      }
      const res = await api()?.add_magnet({
        uri,
        save_path: $('magnetSavePath').value.trim(),
        start_now: $('magnetStartNow').checked,
        sequential: $('magnetSequential').checked,
      });
      if (res && res.error) {
        toast(res.error, 'error');
        return;
      }
      closeModal('magnetModal');
      toast(L.tMagnetAdded);
      if (res && res.id) state.selectedId = res.id;
      poll();
    });

    // Remove confirmation
    $('btnConfirmRemove').addEventListener('click', async () => {
      if (!state.removeId) return;
      const L = t();
      const id = state.removeId;
      const delFiles = $('removeDeleteFiles').checked;
      await api()?.remove_torrent(id, delFiles);
      if (state.selectedId === id) {
        state.selectedId = null;
        state.details = null;
      }
      closeModal('removeModal');
      toast(delFiles ? L.tRemovedWithFiles : L.tRemoved);
      poll();
      renderInspector();
    });

    // Settings view events
    $('btnSetBrowse').addEventListener('click', async () => {
      const dir = await api()?.pick_folder($('setSavePath').value);
      if (dir) {
        $('setSavePath').value = dir;
        setSettingsDirty(true);
      }
    });
    $('btnCheckUpdates').addEventListener('click', () => {
      checkUpdates({ silent: false, sourceOverride: $('setUpdateUrl').value.trim() });
    });
    $('btnDownloadUpdate').addEventListener('click', async () => {
      if (!state.availableUpdate || !state.availableUpdate.download_url) return;
      $('btnDownloadUpdate').disabled = true;
      const res = await api()?.start_update_download(
        state.availableUpdate.download_url,
        state.availableUpdate.sha256 || ''
      );
      if (res && res.error) {
        $('updateStatusText').textContent = t().updateError(res.error);
        $('btnDownloadUpdate').disabled = false;
        return;
      }
      startUpdateProgressPoll();
    });
    $('btnApplyUpdate').addEventListener('click', async () => {
      const res = await api()?.apply_update_and_restart();
      if (res && res.error) {
        toast(res.error === 'not_frozen' ? t().tUpdateNotFrozen : res.error, 'warn');
      }
    });
    $('btnSaveSettings').addEventListener('click', async () => {
      const payload = {
        language: getSelectValue('langSelectWrap') || 'en',
        theme: getSelectValue('themeSelectWrap') || 'auto',
        save_path: $('setSavePath').value.trim(),
        dl_limit_kbps: Math.max(0, Number($('setDlLimit').value) || 0),
        ul_limit_kbps: Math.max(0, Number($('setUlLimit').value) || 0),
        max_active_downloads: Math.max(1, Number($('setMaxActive').value) || 5),
        max_connections: Math.max(20, Number($('setMaxConns').value) || 200),
        listen_port: Math.max(0, Math.min(65535, Number($('setPort').value) || 0)),
        encryption: getSelectValue('encSelectWrap') || 'enabled',
        enable_dht: $('setDht').checked,
        enable_pex: $('setPex').checked,
        enable_lsd: $('setLsd').checked,
        stop_on_complete: $('setStopOnComplete').checked,
        auto_check_updates: $('setAutoUpdate').checked,
        update_url: $('setUpdateUrl').value.trim(),
      };
      const res = await api()?.save_settings(payload);
      if (res && res.error) {
        toast(res.error, 'error');
        return;
      }
      state.settings = res.settings || payload;
      setSettingsDirty(false);
      applyLanguage(state.settings.language || 'en');
      applyTheme(state.settings.theme || 'auto');
      toast(t().tSettingsSaved);
      poll();
    });
    $('btnAssociate').addEventListener('click', async () => {
      const res = await api()?.associate_torrent_ext();
      if (res && res.error) {
        toast(res.error, 'error');
      } else {
        state.isAssociated = true;
        $('btnAssociate').textContent = t().assocLinked;
        toast(t().tAssociated);
      }
    });
    $('btnOpenDataDir').addEventListener('click', () => {
      api()?.open_data_dir();
    });

    // Drag & Drop anywhere
    window.addEventListener('dragenter', (e) => {
      if (!e.dataTransfer || !Array.from(e.dataTransfer.types || []).includes('Files')) return;
      e.preventDefault();
      state.dragDepth++;
      $('dropOverlay').classList.remove('hidden');
    });
    window.addEventListener('dragover', (e) => {
      if (!e.dataTransfer || !Array.from(e.dataTransfer.types || []).includes('Files')) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
    });
    window.addEventListener('dragleave', (e) => {
      if (!e.dataTransfer || !Array.from(e.dataTransfer.types || []).includes('Files')) return;
      e.preventDefault();
      state.dragDepth = Math.max(0, state.dragDepth - 1);
      if (state.dragDepth === 0) $('dropOverlay').classList.add('hidden');
    });
    window.addEventListener('drop', (e) => {
      e.preventDefault();
      state.dragDepth = 0;
      $('dropOverlay').classList.add('hidden');
      const files = e.dataTransfer?.files;
      if (files && files.length > 0) {
        handleDroppedFile(files[0]);
      }
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', async (e) => {
      const inInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);
      if (e.key === 'Escape') {
        if (Array.from(selectRegistry.values()).some((en) => en.el.classList.contains('open'))) {
          closeAllSelects();
          return;
        }
        for (const id of ['addModal', 'magnetModal', 'removeModal']) {
          if (!$(id).classList.contains('hidden')) {
            closeModal(id);
            return;
          }
        }
        if (state.view === 'settings') {
          showTorrentsView();
          return;
        }
        if (state.selectedId) {
          state.selectedId = null;
          state.details = null;
          renderList();
          renderInspector();
        }
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'o') {
        e.preventDefault();
        openTorrentDialog();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'm') {
        e.preventDefault();
        openMagnetModal();
      } else if (!inInput && !anyModalOpen() && e.code === 'Space' && state.selectedId) {
        e.preventDefault();
        await api()?.toggle_pause(state.selectedId);
        poll();
      } else if (!inInput && !anyModalOpen() && e.key === 'Delete' && state.selectedId) {
        const item = state.torrents.find((x) => x.id === state.selectedId);
        if (item) {
          state.removeId = item.id;
          $('removeName').textContent = item.name;
          $('removeDeleteFiles').checked = false;
          openModal('removeModal');
        }
      }
    });

    window.addEventListener('resize', drawSpeedChart);
  }

  async function init() {
    wireEvents();
    drawSpeedChart();
    const a = api();
    try {
      const [info, s, assoc, sysTheme] = await Promise.all([
        a?.get_app_info(),
        a?.get_settings(),
        a?.is_associated(),
        a?.get_system_theme(),
      ]);
      if (info && info.version) state.appVersion = info.version;
      if (s) state.settings = s;
      if (sysTheme === 'light' || sysTheme === 'dark') state.sysTheme = sysTheme;
      state.isAssociated = !!assoc;
      try {
        updateMaximizeIcon(await a?.win_is_maximized());
      } catch {}
      applyTheme((s && s.theme) || 'auto', { syncNative: true });
      applyLanguage(s && s.language === 'ru' ? 'ru' : 'en');
    } catch {
      applyTheme('auto', { syncNative: false });
      applyLanguage('en');
    }

    // Follow Windows theme changes live when Theme = Auto
    const mq = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)');
    if (mq && mq.addEventListener) {
      mq.addEventListener('change', async () => {
        try {
          const st = await a?.get_system_theme();
          if (st === 'light' || st === 'dark') state.sysTheme = st;
        } catch {}
        if (state.themePref === 'auto') applyTheme('auto', { syncNative: true });
      });
    }

    await poll();
    state.pollTimer = setInterval(poll, 1000);
    state.detailTimer = setInterval(pollDetails, 1500);

    try {
      const pending = await a?.consume_pending_opens();
      if (pending && pending.length > 0) {
        window.__ringTorrentOpenPayload(pending[0]);
      }
    } catch {}

    // Silent background update check on startup + every 6 hours when enabled
    const scheduleUpdateChecks = () => {
      clearInterval(state.updateCheckInterval);
      if (state.settings && state.settings.auto_check_updates && state.settings.update_url) {
        state.updateCheckInterval = setInterval(() => {
          if (state.settings && state.settings.auto_check_updates && state.settings.update_url) {
            checkUpdates({ silent: true });
          }
        }, 6 * 60 * 60 * 1000);
      }
    };
    if (state.settings && state.settings.auto_check_updates && state.settings.update_url) {
      setTimeout(() => checkUpdates({ silent: true }), 2500);
      scheduleUpdateChecks();
    }
  }

  if (window.pywebview && window.pywebview.api) {
    init();
  } else {
    window.addEventListener('pywebviewready', init, { once: true });
  }
})();
