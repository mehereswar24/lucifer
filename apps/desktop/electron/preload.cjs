const { contextBridge, ipcRenderer, webUtils } = require('electron')

contextBridge.exposeInMainWorld('neptuneDesktop', {
  getConnection: profile => ipcRenderer.invoke('neptune:connection', profile),
  revalidateConnection: () => ipcRenderer.invoke('neptune:connection:revalidate'),
  touchBackend: profile => ipcRenderer.invoke('neptune:backend:touch', profile),
  getGatewayWsUrl: profile => ipcRenderer.invoke('neptune:gateway:ws-url', profile),
  openSessionWindow: (sessionId, opts) => ipcRenderer.invoke('neptune:window:openSession', sessionId, opts),
  openNewSessionWindow: () => ipcRenderer.invoke('neptune:window:openNewSession'),
  petOverlay: {
    // Main renderer → main process: window lifecycle + drag. `request` is
    // `{ bounds, screen }`; resolves with the screen bounds it actually used.
    open: request => ipcRenderer.invoke('neptune:pet-overlay:open', request),
    close: () => ipcRenderer.invoke('neptune:pet-overlay:close'),
    setBounds: bounds => ipcRenderer.send('neptune:pet-overlay:set-bounds', bounds),
    setIgnoreMouse: ignore => ipcRenderer.send('neptune:pet-overlay:ignore-mouse', ignore),
    // Flip the overlay focusable (and focus it) while the composer needs keys.
    setFocusable: focusable => ipcRenderer.send('neptune:pet-overlay:set-focusable', focusable),
    // Main renderer → overlay (forwarded by main): push the latest pet state.
    pushState: payload => ipcRenderer.send('neptune:pet-overlay:state', payload),
    // Overlay → main renderer (forwarded by main): pop back in / composer submit.
    control: payload => ipcRenderer.send('neptune:pet-overlay:control', payload),
    // Overlay subscribes to state pushes.
    onState: callback => {
      const listener = (_event, payload) => callback(payload)
      ipcRenderer.on('neptune:pet-overlay:state', listener)
      return () => ipcRenderer.removeListener('neptune:pet-overlay:state', listener)
    },
    // Main renderer subscribes to overlay control messages.
    onControl: callback => {
      const listener = (_event, payload) => callback(payload)
      ipcRenderer.on('neptune:pet-overlay:control', listener)
      return () => ipcRenderer.removeListener('neptune:pet-overlay:control', listener)
    }
  },
  getBootProgress: () => ipcRenderer.invoke('neptune:boot-progress:get'),
  getConnectionConfig: profile => ipcRenderer.invoke('neptune:connection-config:get', profile),
  saveConnectionConfig: payload => ipcRenderer.invoke('neptune:connection-config:save', payload),
  applyConnectionConfig: payload => ipcRenderer.invoke('neptune:connection-config:apply', payload),
  testConnectionConfig: payload => ipcRenderer.invoke('neptune:connection-config:test', payload),
  probeConnectionConfig: remoteUrl => ipcRenderer.invoke('neptune:connection-config:probe', remoteUrl),
  oauthLoginConnectionConfig: remoteUrl => ipcRenderer.invoke('neptune:connection-config:oauth-login', remoteUrl),
  oauthLogoutConnectionConfig: remoteUrl => ipcRenderer.invoke('neptune:connection-config:oauth-logout', remoteUrl),
  profile: {
    get: () => ipcRenderer.invoke('neptune:profile:get'),
    set: name => ipcRenderer.invoke('neptune:profile:set', name)
  },
  api: request => ipcRenderer.invoke('neptune:api', request),
  notify: payload => ipcRenderer.invoke('neptune:notify', payload),
  requestMicrophoneAccess: () => ipcRenderer.invoke('neptune:requestMicrophoneAccess'),
  readFileDataUrl: filePath => ipcRenderer.invoke('neptune:readFileDataUrl', filePath),
  readFileText: filePath => ipcRenderer.invoke('neptune:readFileText', filePath),
  selectPaths: options => ipcRenderer.invoke('neptune:selectPaths', options),
  writeClipboard: text => ipcRenderer.invoke('neptune:writeClipboard', text),
  saveImageFromUrl: url => ipcRenderer.invoke('neptune:saveImageFromUrl', url),
  saveImageBuffer: (data, ext) => ipcRenderer.invoke('neptune:saveImageBuffer', { data, ext }),
  saveClipboardImage: () => ipcRenderer.invoke('neptune:saveClipboardImage'),
  getPathForFile: file => {
    try {
      return webUtils.getPathForFile(file) || ''
    } catch {
      return ''
    }
  },
  normalizePreviewTarget: (target, baseDir) => ipcRenderer.invoke('neptune:normalizePreviewTarget', target, baseDir),
  watchPreviewFile: url => ipcRenderer.invoke('neptune:watchPreviewFile', url),
  stopPreviewFileWatch: id => ipcRenderer.invoke('neptune:stopPreviewFileWatch', id),
  setTitleBarTheme: payload => ipcRenderer.send('neptune:titlebar-theme', payload),
  setNativeTheme: mode => ipcRenderer.send('neptune:native-theme', mode),
  setTranslucency: payload => ipcRenderer.send('neptune:translucency', payload),
  setPreviewShortcutActive: active => ipcRenderer.send('neptune:previewShortcutActive', Boolean(active)),
  openExternal: url => ipcRenderer.invoke('neptune:openExternal', url),
  openPreviewInBrowser: url => ipcRenderer.invoke('neptune:openPreviewInBrowser', url),
  fetchLinkTitle: url => ipcRenderer.invoke('neptune:fetchLinkTitle', url),
  sanitizeWorkspaceCwd: cwd => ipcRenderer.invoke('neptune:workspace:sanitize', cwd),
  settings: {
    getDefaultProjectDir: () => ipcRenderer.invoke('neptune:setting:defaultProjectDir:get'),
    setDefaultProjectDir: dir => ipcRenderer.invoke('neptune:setting:defaultProjectDir:set', dir),
    pickDefaultProjectDir: () => ipcRenderer.invoke('neptune:setting:defaultProjectDir:pick')
  },
  revealLogs: () => ipcRenderer.invoke('neptune:logs:reveal'),
  getRecentLogs: () => ipcRenderer.invoke('neptune:logs:recent'),
  readDir: dirPath => ipcRenderer.invoke('neptune:fs:readDir', dirPath),
  gitRoot: startPath => ipcRenderer.invoke('neptune:fs:gitRoot', startPath),
  revealPath: targetPath => ipcRenderer.invoke('neptune:fs:reveal', targetPath),
  renamePath: (targetPath, newName) => ipcRenderer.invoke('neptune:fs:rename', targetPath, newName),
  writeTextFile: (filePath, content) => ipcRenderer.invoke('neptune:fs:writeText', filePath, content),
  trashPath: targetPath => ipcRenderer.invoke('neptune:fs:trash', targetPath),
  git: {
    worktreeList: repoPath => ipcRenderer.invoke('neptune:git:worktreeList', repoPath),
    worktreeAdd: (repoPath, options) => ipcRenderer.invoke('neptune:git:worktreeAdd', repoPath, options),
    worktreeRemove: (repoPath, worktreePath, options) =>
      ipcRenderer.invoke('neptune:git:worktreeRemove', repoPath, worktreePath, options),
    branchSwitch: (repoPath, branch) => ipcRenderer.invoke('neptune:git:branchSwitch', repoPath, branch),
    branchList: repoPath => ipcRenderer.invoke('neptune:git:branchList', repoPath),
    repoStatus: repoPath => ipcRenderer.invoke('neptune:git:repoStatus', repoPath),
    fileDiff: (repoPath, filePath) => ipcRenderer.invoke('neptune:git:fileDiff', repoPath, filePath),
    scanRepos: (roots, options) => ipcRenderer.invoke('neptune:git:scanRepos', roots, options),
    review: {
      list: (repoPath, scope, baseRef) => ipcRenderer.invoke('neptune:git:review:list', repoPath, scope, baseRef),
      diff: (repoPath, filePath, scope, baseRef, staged) =>
        ipcRenderer.invoke('neptune:git:review:diff', repoPath, filePath, scope, baseRef, staged),
      stage: (repoPath, filePath) => ipcRenderer.invoke('neptune:git:review:stage', repoPath, filePath),
      unstage: (repoPath, filePath) => ipcRenderer.invoke('neptune:git:review:unstage', repoPath, filePath),
      revert: (repoPath, filePath) => ipcRenderer.invoke('neptune:git:review:revert', repoPath, filePath),
      revParse: (repoPath, ref) => ipcRenderer.invoke('neptune:git:review:revParse', repoPath, ref),
      commit: (repoPath, message, push) => ipcRenderer.invoke('neptune:git:review:commit', repoPath, message, push),
      commitContext: repoPath => ipcRenderer.invoke('neptune:git:review:commitContext', repoPath),
      push: repoPath => ipcRenderer.invoke('neptune:git:review:push', repoPath),
      shipInfo: repoPath => ipcRenderer.invoke('neptune:git:review:shipInfo', repoPath),
      createPr: repoPath => ipcRenderer.invoke('neptune:git:review:createPr', repoPath)
    }
  },
  terminal: {
    dispose: id => ipcRenderer.invoke('neptune:terminal:dispose', id),
    resize: (id, size) => ipcRenderer.invoke('neptune:terminal:resize', id, size),
    start: options => ipcRenderer.invoke('neptune:terminal:start', options),
    write: (id, data) => ipcRenderer.invoke('neptune:terminal:write', id, data),
    onData: (id, callback) => {
      const channel = `neptune:terminal:${id}:data`
      const listener = (_event, payload) => callback(payload)
      ipcRenderer.on(channel, listener)
      return () => ipcRenderer.removeListener(channel, listener)
    },
    onExit: (id, callback) => {
      const channel = `neptune:terminal:${id}:exit`
      const listener = (_event, payload) => callback(payload)
      ipcRenderer.on(channel, listener)
      return () => ipcRenderer.removeListener(channel, listener)
    }
  },
  onClosePreviewRequested: callback => {
    const listener = () => callback()
    ipcRenderer.on('neptune:close-preview-requested', listener)
    return () => ipcRenderer.removeListener('neptune:close-preview-requested', listener)
  },
  onOpenUpdatesRequested: callback => {
    const listener = () => callback()
    ipcRenderer.on('neptune:open-updates', listener)
    return () => ipcRenderer.removeListener('neptune:open-updates', listener)
  },
  onDeepLink: callback => {
    const listener = (_event, payload) => callback(payload)
    ipcRenderer.on('neptune:deep-link', listener)
    return () => ipcRenderer.removeListener('neptune:deep-link', listener)
  },
  signalDeepLinkReady: () => ipcRenderer.invoke('neptune:deep-link-ready'),
  onWindowStateChanged: callback => {
    const listener = (_event, payload) => callback(payload)
    ipcRenderer.on('neptune:window-state-changed', listener)
    return () => ipcRenderer.removeListener('neptune:window-state-changed', listener)
  },
  onFocusSession: callback => {
    const listener = (_event, sessionId) => callback(sessionId)
    ipcRenderer.on('neptune:focus-session', listener)
    return () => ipcRenderer.removeListener('neptune:focus-session', listener)
  },
  onNotificationAction: callback => {
    const listener = (_event, payload) => callback(payload)
    ipcRenderer.on('neptune:notification-action', listener)
    return () => ipcRenderer.removeListener('neptune:notification-action', listener)
  },
  onPreviewFileChanged: callback => {
    const listener = (_event, payload) => callback(payload)
    ipcRenderer.on('neptune:preview-file-changed', listener)
    return () => ipcRenderer.removeListener('neptune:preview-file-changed', listener)
  },
  onBackendExit: callback => {
    const listener = (_event, payload) => callback(payload)
    ipcRenderer.on('neptune:backend-exit', listener)
    return () => ipcRenderer.removeListener('neptune:backend-exit', listener)
  },
  onPowerResume: callback => {
    const listener = () => callback()
    ipcRenderer.on('neptune:power-resume', listener)
    return () => ipcRenderer.removeListener('neptune:power-resume', listener)
  },
  onBootProgress: callback => {
    const listener = (_event, payload) => callback(payload)
    ipcRenderer.on('neptune:boot-progress', listener)
    return () => ipcRenderer.removeListener('neptune:boot-progress', listener)
  },
  // First-launch bootstrap progress -- emitted by the install.ps1 stage
  // runner in main.cjs (apps/desktop/electron/bootstrap-runner.cjs).
  // Renderer's install overlay subscribes to live events and queries the
  // current snapshot via getBootstrapState() to recover after a devtools
  // reload mid-bootstrap.
  getBootstrapState: () => ipcRenderer.invoke('neptune:bootstrap:get'),
  resetBootstrap: () => ipcRenderer.invoke('neptune:bootstrap:reset'),
  repairBootstrap: () => ipcRenderer.invoke('neptune:bootstrap:repair'),
  cancelBootstrap: () => ipcRenderer.invoke('neptune:bootstrap:cancel'),
  onBootstrapEvent: callback => {
    const listener = (_event, payload) => callback(payload)
    ipcRenderer.on('neptune:bootstrap:event', listener)
    return () => ipcRenderer.removeListener('neptune:bootstrap:event', listener)
  },
  getVersion: () => ipcRenderer.invoke('neptune:version'),
  getRemoteDisplayReason: () => ipcRenderer.invoke('neptune:get-remote-display-reason'),
  uninstall: {
    summary: () => ipcRenderer.invoke('neptune:uninstall:summary'),
    run: mode => ipcRenderer.invoke('neptune:uninstall:run', { mode })
  },
  updates: {
    check: () => ipcRenderer.invoke('neptune:updates:check'),
    apply: opts => ipcRenderer.invoke('neptune:updates:apply', opts),
    getBranch: () => ipcRenderer.invoke('neptune:updates:branch:get'),
    setBranch: name => ipcRenderer.invoke('neptune:updates:branch:set', name),
    onProgress: callback => {
      const listener = (_event, payload) => callback(payload)
      ipcRenderer.on('neptune:updates:progress', listener)
      return () => ipcRenderer.removeListener('neptune:updates:progress', listener)
    }
  },
  themes: {
    fetchMarketplace: id => ipcRenderer.invoke('neptune:vscode-theme:fetch', id),
    searchMarketplace: query => ipcRenderer.invoke('neptune:vscode-theme:search', query)
  }
})
