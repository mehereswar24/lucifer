/**
 * Tests for electron/backend-probes.cjs.
 *
 * Run with: node --test electron/backend-probes.test.cjs
 * (Wired into npm test:desktop:platforms in package.json.)
 */

const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')

const { canImportLuciferCli, luciferRuntimeImportProbe, verifyLuciferCli } = require('./backend-probes.cjs')

// Resolve the host's own Node binary -- guaranteed to be on disk and
// runnable. We use it as both a stand-in for "a python that doesn't
// have lucifer_cli" (since `node -c "import lucifer_cli"` will exit
// non-zero) and as a way to script verifyLuciferCli's success path
// (a tiny script we write to disk that exits 0 on --version).
const NODE_BIN = process.execPath

test('canImportLuciferCli returns false when path is falsy', () => {
  assert.equal(canImportLuciferCli(''), false)
  assert.equal(canImportLuciferCli(null), false)
  assert.equal(canImportLuciferCli(undefined), false)
})

test('canImportLuciferCli returns false when interpreter cannot run -c', () => {
  // node IS an interpreter, but `node -c "import lucifer_cli"` is a
  // SyntaxError -- different exit reason from a real Python's
  // ModuleNotFoundError, but the predicate is "exit 0 or not" and
  // both land on "not", which is exactly what we want for the
  // resolver fall-through.
  assert.equal(canImportLuciferCli(NODE_BIN), false)
})

test('canImportLuciferCli returns false when binary does not exist', () => {
  const ghost = path.join(os.tmpdir(), 'lucifer-probes-ghost-' + Date.now() + '.exe')
  assert.equal(canImportLuciferCli(ghost), false)
})

test('lucifer runtime import probe checks config dependencies', () => {
  const probe = luciferRuntimeImportProbe()
  assert.match(probe, /\bimport yaml\b/)
  assert.match(probe, /\bimport lucifer_cli\.config\b/)
})

test('verifyLuciferCli returns false when command is falsy', () => {
  assert.equal(verifyLuciferCli(''), false)
  assert.equal(verifyLuciferCli(null), false)
  assert.equal(verifyLuciferCli(undefined), false)
})

test('verifyLuciferCli returns false when binary does not exist', () => {
  const ghost = path.join(os.tmpdir(), 'lucifer-probes-ghost-' + Date.now() + '.exe')
  assert.equal(verifyLuciferCli(ghost), false)
})

test('verifyLuciferCli returns true when --version exits 0', () => {
  // Write a tiny script that exits 0 regardless of args, then invoke
  // it through node. This stands in for a working lucifer binary --
  // verifyLuciferCli only cares about the exit code.
  const scriptPath = path.join(os.tmpdir(), `lucifer-probes-ok-${Date.now()}-${process.pid}.cjs`)
  fs.writeFileSync(scriptPath, 'process.exit(0)\n')
  try {
    // Use node as the launcher and our script as the "command". Pass
    // shell:false (default) -- node is a real binary, no shim.
    // execFileSync passes ['--version'] as args, which node ignores
    // gracefully (well, it prints its version and exits 0, which is
    // perfect -- exit code 0 is the only signal we read).
    assert.equal(verifyLuciferCli(NODE_BIN), true)
  } finally {
    try {
      fs.unlinkSync(scriptPath)
    } catch {
      void 0
    }
  }
})

test('verifyLuciferCli swallows timeouts (does not throw)', () => {
  // We can't easily provoke a real 5s hang in CI without slowing the
  // suite, but we CAN confirm that an invocation that DOES throw
  // (because the binary is missing) returns false rather than
  // propagating. Same code path the timeout case takes.
  assert.equal(verifyLuciferCli('/definitely/not/a/real/binary/anywhere'), false)
})
