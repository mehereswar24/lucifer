const { contextBridge, ipcRenderer, webUtils } = require('electron')

contextBridge.exposeInMainWorld('luciferDesktop', {
  getConnection: profile => ipcRenderer.invoke('lucifer:connection', profile),
  revalidateConnection: () => ipcRenderer.invoke('lucifer:connection:revalidate'),
  touchBackend: profile => ipcRenderer.invoke('lucifer:backend:touch', profile),
  getGatewayWsUrl: profile => ipcRenderer.invoke('lucifer:gateway:ws-url', profile),
  openSessionWindow: (sessionId, opts) => ipcRenderer.invoke('lucifer:window:openSession', sessionId, opts),
  openNewSessionWindow: () => ipcRenderer.invoke('lucifer:window:openNewSession'),
  petOverlay: {
    // Main renderer → main process: window lifecycle + drag. `request` is
    // `{ bounds, screen }`; resolves with the screen bounds it actually used.
    open: request => ipcRenderer.invoke('lucifer:pet-overlay:open', request),
    close: () => ipcRenderer.invoke('lucifer:pet-overlay:close'),
    setBounds: bounds => ipcRenderer.send('lucifer:pet-overlay:set-bounds', bounds),
    setIgnoreMouse: ignore => ipcRenderer.send('lucifer:pet-overlay:ignore-mouse', ignore),
    // Flip the overlay focusable (and focus it) while the composer needs keys.
    setFocusable: focusable => ipcRenderer.send('lucifer:pet-overlay:set-focusable', focusable),
    // Main renderer → overlay (forwarded by main): push the latest pet state.
    pushState: payload => ipcRenderer.send('lucifer:pet-overlay:state', payload),
    // Overlay → main renderer (forwarded by main): pop back in / composer submit.
    control: payload => ipcRenderer.send('lucifer:pet-overlay:control', payload),
    // Overlay subscribes to state pushes.
    onState: callback => {
      const listener = (_event, payload) => callback(payload)
      ipcRenderer.on('lucifer:pet-overlay:state', listener)
      return () => ipcRenderer.removeListener('lucifer:pet-overlay:state', listener)
    },
    // Main renderer subscribes to overlay control messages.
    onControl: callback => {
      const listener = (_event, payload) => callback(payload)
      ipcRenderer.on('lucifer:pet-overlay:control', listener)
      return () => ipcRenderer.removeListener('lucifer:pet-overlay:control', listener)
    }
  },
  getBootProgress: () => ipcRenderer.invoke('lucifer:boot-progress:get'),
  getConnectionConfig: profile => ipcRenderer.invoke('lucifer:connection-config:get', profile),
  saveConnectionConfig: payload => ipcRenderer.invoke('lucifer:connection-config:save', payload),
  applyConnectionConfig: payload => ipcRenderer.invoke('lucifer:connection-config:apply', payload),
  testConnectionConfig: payload => ipcRenderer.invoke('lucifer:connection-config:test', payload),
  probeConnectionConfig: remoteUrl => ipcRenderer.invoke('lucifer:connection-config:probe', remoteUrl),
  oauthLoginConnectionConfig: remoteUrl => ipcRenderer.invoke('lucifer:connection-config:oauth-login', remoteUrl),
  oauthLogoutConnectionConfig: remoteUrl => ipcRenderer.invoke('lucifer:connection-config:oauth-logout', remoteUrl),
  profile: {
    get: () => ipcRenderer.invoke('lucifer:profile:get'),
    set: name => ipcRenderer.invoke('lucifer:profile:set', name)
  },
  api: request => ipcRenderer.invoke('lucifer:api', request),
  notify: payload => ipcRenderer.invoke('lucifer:notify', payload),
  requestMicrophoneAccess: () => ipcRenderer.invoke('lucifer:requestMicrophoneAccess'),
  readFileDataUrl: filePath => ipcRenderer.invoke('lucifer:readFileDataUrl', filePath),
  readFileText: filePath => ipcRenderer.invoke('lucifer:readFileText', filePath),
  selectPaths: options => ipcRenderer.invoke('lucifer:selectPaths', options),
  writeClipboard: text => ipcRenderer.invoke('lucifer:writeClipboard', text),
  saveImageFromUrl: url => ipcRenderer.invoke('lucifer:saveImageFromUrl', url),
  saveImageBuffer: (data, ext) => ipcRenderer.invoke('lucifer:saveImageBuffer', { data, ext }),
  saveClipboardImage: () => ipcRenderer.invoke('lucifer:saveClipboardImage'),
  getPathForFile: file => {
    try {
      return webUtils.getPathForFile(file) || ''
    } catch {
      return ''
    }
  },
  normalizePreviewTarget: (target, baseDir) => ipcRenderer.invoke('lucifer:normalizePreviewTarget', target, baseDir),
  watchPreviewFile: url => ipcRenderer.invoke('lucifer:watchPreviewFile', url),
  stopPreviewFileWatch: id => ipcRenderer.invoke('lucifer:stopPreviewFileWatch', id),
  setTitleBarTheme: payload => ipcRenderer.send('lucifer:titlebar-theme', payload),
  setNativeTheme: mode => ipcRenderer.send('lucifer:native-theme', mode),
  setTranslucency: payload => ipcRenderer.send('lucifer:translucency', payload),
  setPreviewShortcutActive: active => ipcRenderer.send('lucifer:previewShortcutActive', Boolean(active)),
  openExternal: url => ipcRenderer.invoke('lucifer:openExternal', url),
  openPreviewInBrowser: url => ipcRenderer.invoke('lucifer:openPreviewInBrowser', url),
  fetchLinkTitle: url => ipcRenderer.invoke('lucifer:fetchLinkTitle', url),
  sanitizeWorkspaceCwd: cwd => ipcRenderer.invoke('lucifer:workspace:sanitize', cwd),
  settings: {
    getDefaultProjectDir: () => ipcRenderer.invoke('lucifer:setting:defaultProjectDir:get'),
    setDefaultProjectDir: dir => ipcRenderer.invoke('lucifer:setting:defaultProjectDir:set', dir),
    pickDefaultProjectDir: () => ipcRenderer.invoke('lucifer:setting:defaultProjectDir:pick')
  },
  revealLogs: () => ipcRenderer.invoke('lucifer:logs:reveal'),
  getRecentLogs: () => ipcRenderer.invoke('lucifer:logs:recent'),
  readDir: dirPath => ipcRenderer.invoke('lucifer:fs:readDir', dirPath),
  gitRoot: startPath => ipcRenderer.invoke('lucifer:fs:gitRoot', startPath),
  revealPath: targetPath => ipcRenderer.invoke('lucifer:fs:reveal', targetPath),
  renamePath: (targetPath, newName) => ipcRenderer.invoke('lucifer:fs:rename', targetPath, newName),
  writeTextFile: (filePath, content) => ipcRenderer.invoke('lucifer:fs:writeText', filePath, content),
  trashPath: targetPath => ipcRenderer.invoke('lucifer:fs:trash', targetPath),
  git: {
    worktreeList: repoPath => ipcRenderer.invoke('lucifer:git:worktreeList', repoPath),
    worktreeAdd: (repoPath, options) => ipcRenderer.invoke('lucifer:git:worktreeAdd', repoPath, options),
    worktreeRemove: (repoPath, worktreePath, options) =>
      ipcRenderer.invoke('lucifer:git:worktreeRemove', repoPath, worktreePath, options),
    branchSwitch: (repoPath, branch) => ipcRenderer.invoke('lucifer:git:branchSwitch', repoPath, branch),
    branchList: repoPath => ipcRenderer.invoke('lucifer:git:branchList', repoPath),
    repoStatus: repoPath => ipcRenderer.invoke('lucifer:git:repoStatus', repoPath),
    fileDiff: (repoPath, filePath) => ipcRenderer.invoke('lucifer:git:fileDiff', repoPath, filePath),
    scanRepos: (roots, options) => ipcRenderer.invoke('lucifer:git:scanRepos', roots, options),
    review: {
      list: (repoPath, scope, baseRef) => ipcRenderer.invoke('lucifer:git:review:list', repoPath, scope, baseRef),
      diff: (repoPath, filePath, scope, baseRef, staged) =>
        ipcRenderer.invoke('lucifer:git:review:diff', repoPath, filePath, scope, baseRef, staged),
      stage: (repoPath, filePath) => ipcRenderer.invoke('lucifer:git:review:stage', repoPath, filePath),
      unstage: (repoPath, filePath) => ipcRenderer.invoke('lucifer:git:review:unstage', repoPath, filePath),
      revert: (repoPath, filePath) => ipcRenderer.invoke('lucifer:git:review:revert', repoPath, filePath),
      revParse: (repoPath, ref) => ipcRenderer.invoke('lucifer:git:review:revParse', repoPath, ref),
      commit: (repoPath, message, push) => ipcRenderer.invoke('lucifer:git:review:commit', repoPath, message, push),
      commitContext: repoPath => ipcRenderer.invoke('lucifer:git:review:commitContext', repoPath),
      push: repoPath => ipcRenderer.invoke('lucifer:git:review:push', repoPath),
      shipInfo: repoPath => ipcRenderer.invoke('lucifer:git:review:shipInfo', repoPath),
      createPr: repoPath => ipcRenderer.invoke('lucifer:git:review:createPr', repoPath)
    }
  },
  terminal: {
    dispose: id => ipcRenderer.invoke('lucifer:terminal:dispose', id),
    resize: (id, size) => ipcRenderer.invoke('lucifer:terminal:resize', id, size),
    start: options => ipcRenderer.invoke('lucifer:terminal:start', options),
    write: (id, data) => ipcRenderer.invoke('lucifer:terminal:write', id, data),
    onData: (id, callback) => {
      const channel = `lucifer:terminal:${id}:data`
      const listener = (_event, payload) => callback(payload)
      ipcRenderer.on(channel, listener)
      return () => ipcRenderer.removeListener(channel, listener)
    },
    onExit: (id, callback) => {
      const channel = `lucifer:terminal:${id}:exit`
      const listener = (_event, payload) => callback(payload)
      ipcRenderer.on(channel, listener)
      return () => ipcRenderer.removeListener(channel, listener)
    }
  },
  onClosePreviewRequested: callback => {
    const listener = () => callback()
    ipcRenderer.on('lucifer:close-preview-requested', listener)
    return () => ipcRenderer.removeListener('lucifer:close-preview-requested', listener)
  },
  onOpenUpdatesRequested: callback => {
    const listener = () => callback()
    ipcRenderer.on('lucifer:open-updates', listener)
    return () => ipcRenderer.removeListener('lucifer:open-updates', listener)
  },
  onDeepLink: callback => {
    const listener = (_event, payload) => callback(payload)
    ipcRenderer.on('lucifer:deep-link', listener)
    return () => ipcRenderer.removeListener('lucifer:deep-link', listener)
  },
  signalDeepLinkReady: () => ipcRenderer.invoke('lucifer:deep-link-ready'),
  onWindowStateChanged: callback => {
    const listener = (_event, payload) => callback(payload)
    ipcRenderer.on('lucifer:window-state-changed', listener)
    return () => ipcRenderer.removeListener('lucifer:window-state-changed', listener)
  },
  onFocusSession: callback => {
    const listener = (_event, sessionId) => callback(sessionId)
    ipcRenderer.on('lucifer:focus-session', listener)
    return () => ipcRenderer.removeListener('lucifer:focus-session', listener)
  },
  onNotificationAction: callback => {
    const listener = (_event, payload) => callback(payload)
    ipcRenderer.on('lucifer:notification-action', listener)
    return () => ipcRenderer.removeListener('lucifer:notification-action', listener)
  },
  onPreviewFileChanged: callback => {
    const listener = (_event, payload) => callback(payload)
    ipcRenderer.on('lucifer:preview-file-changed', listener)
    return () => ipcRenderer.removeListener('lucifer:preview-file-changed', listener)
  },
  onBackendExit: callback => {
    const listener = (_event, payload) => callback(payload)
    ipcRenderer.on('lucifer:backend-exit', listener)
    return () => ipcRenderer.removeListener('lucifer:backend-exit', listener)
  },
  onPowerResume: callback => {
    const listener = () => callback()
    ipcRenderer.on('lucifer:power-resume', listener)
    return () => ipcRenderer.removeListener('lucifer:power-resume', listener)
  },
  onBootProgress: callback => {
    const listener = (_event, payload) => callback(payload)
    ipcRenderer.on('lucifer:boot-progress', listener)
    return () => ipcRenderer.removeListener('lucifer:boot-progress', listener)
  },
  // First-launch bootstrap progress -- emitted by the install.ps1 stage
  // runner in main.cjs (apps/desktop/electron/bootstrap-runner.cjs).
  // Renderer's install overlay subscribes to live events and queries the
  // current snapshot via getBootstrapState() to recover after a devtools
  // reload mid-bootstrap.
  getBootstrapState: () => ipcRenderer.invoke('lucifer:bootstrap:get'),
  resetBootstrap: () => ipcRenderer.invoke('lucifer:bootstrap:reset'),
  repairBootstrap: () => ipcRenderer.invoke('lucifer:bootstrap:repair'),
  cancelBootstrap: () => ipcRenderer.invoke('lucifer:bootstrap:cancel'),
  onBootstrapEvent: callback => {
    const listener = (_event, payload) => callback(payload)
    ipcRenderer.on('lucifer:bootstrap:event', listener)
    return () => ipcRenderer.removeListener('lucifer:bootstrap:event', listener)
  },
  getVersion: () => ipcRenderer.invoke('lucifer:version'),
  getRemoteDisplayReason: () => ipcRenderer.invoke('lucifer:get-remote-display-reason'),
  uninstall: {
    summary: () => ipcRenderer.invoke('lucifer:uninstall:summary'),
    run: mode => ipcRenderer.invoke('lucifer:uninstall:run', { mode })
  },
  updates: {
    check: () => ipcRenderer.invoke('lucifer:updates:check'),
    apply: opts => ipcRenderer.invoke('lucifer:updates:apply', opts),
    getBranch: () => ipcRenderer.invoke('lucifer:updates:branch:get'),
    setBranch: name => ipcRenderer.invoke('lucifer:updates:branch:set', name),
    onProgress: callback => {
      const listener = (_event, payload) => callback(payload)
      ipcRenderer.on('lucifer:updates:progress', listener)
      return () => ipcRenderer.removeListener('lucifer:updates:progress', listener)
    }
  },
  themes: {
    fetchMarketplace: id => ipcRenderer.invoke('lucifer:vscode-theme:fetch', id),
    searchMarketplace: query => ipcRenderer.invoke('lucifer:vscode-theme:search', query)
  }
})
