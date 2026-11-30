import { createServer, request as httpRequest, type ServerResponse } from 'http'
import { randomUUID } from 'node:crypto'
import next from 'next'
import { WebSocketServer, WebSocket } from 'ws'
import * as pty from 'node-pty'
import { sessions } from './src/infrastructure/docker/sessions.store'
import { dockerLabService } from './src/infrastructure/docker/docker.service'
import { cacheService, CACHE_KEYS, CACHE_TTL } from './src/infrastructure/cache'
import { labConfig } from './src/config/lab.config'
import { TERMINAL_WS_PATH } from './src/lib/constants'
import { mediaConfig } from './src/config/media.config'
import { MEDIA_UPLOAD_PATH } from './src/lib/media'
import { getToken } from 'next-auth/jwt'
import type { IncomingMessage } from 'http'
// NOT a top-level import: `src/repositories` transitively imports `@/lib/prisma`, which builds its
// PrismaPg connection pool from `process.env.DATABASE_URL` at module-evaluation time. Top-level
// imports execute before `app.prepare()` below runs Next's own .env loading, so importing it here
// would permanently bake in an undefined connection string for the life of this process (every
// query would fail with a Postgres SASL auth error). Importing it lazily, after `app.prepare()`
// has resolved, guarantees env vars are already loaded.
type CommandLogRepo = typeof import('./src/repositories').commandLogRepo
let commandLogRepoPromise: Promise<CommandLogRepo> | null = null
function getCommandLogRepo(): Promise<CommandLogRepo> {
  if (!commandLogRepoPromise) commandLogRepoPromise = import('./src/repositories').then((m) => m.commandLogRepo)
  return commandLogRepoPromise
}

// The terminal WebSocket bypasses Next (and its proxy), so it authenticates on its own: the Auth.js
// session cookie must belong to an active account, and that account must own the Docker session.
async function authenticateUpgrade(req: IncomingMessage): Promise<string | null> {
  const secret = process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET
  if (!secret) return null
  const headers = Object.fromEntries(Object.entries(req.headers).map(([k, v]) => [k, Array.isArray(v) ? v.join(', ') : (v ?? '')]))
  const token = await getToken({ req: { headers }, secret, secureCookie: process.env.NEXTAUTH_URL?.startsWith('https://') ?? false })
  if (!token?.sub) return null
  const { userRepo } = await import('./src/repositories')
  // Tokens issued before accounts existed carry the email as subject.
  const user = (await userRepo.findById(token.sub)) ?? (token.email ? await userRepo.findByEmail(token.email) : null)
  return user && !user.disabledAt ? user.id : null
}

const upgradeUsers = new WeakMap<IncomingMessage, string>()

const MAX_COMMAND_OUTPUT_CHARS = 4_000

interface LineBuffer {
  feed(chunk: string): string[]
}

interface PendingCommandLog {
  entryId: Promise<string | null>
  output: string
}

function createLineBuffer(): LineBuffer {
  let buffer = ''
  return {
    feed(chunk: string): string[] {
      const commands: string[] = []
      let i = 0
      while (i < chunk.length) {
        const char = chunk[i]
        if (char === '\x1b') {
          // Skip a CSI/escape sequence: ESC '[' ... <letter>, or a single-char escape otherwise.
          i++
          if (chunk[i] === '[') {
            i++
            while (i < chunk.length && !/[A-Za-z~]/.test(chunk[i])) i++
            i++
          }
          continue
        }
        if (char === '\r' || char === '\n') {
          const command = buffer.trim()
          buffer = ''
          if (command.length > 0) commands.push(command)
        } else if (char === '\x7f' || char === '\b') {
          buffer = buffer.slice(0, -1)
        } else if (char === '\x03') {
          buffer = ''
        } else if (char >= ' ') {
          buffer += char
        }
        i++
      }
      return commands
    },
  }
}

function sanitizeCommandOutput(output: string): string {
  return output
    .replace(/\x1B\[[0-?]*[ -/]*[@-~]/g, '')
    .replace(/\x1B\][^\x07]*(?:\x07|\x1B\\)/g, '')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .slice(-MAX_COMMAND_OUTPUT_CHARS)
}

// Resumable media uploads (tus protocol) go to the tusd container, streamed both ways without
// buffering (videos can weigh gigabytes). Same origin for the browser, so its session cookie
// reaches tusd, which forwards it to /api/media/hook for authorization.
function proxyToTusd(req: IncomingMessage, res: ServerResponse): void {
  const target = new URL(req.url ?? '/', mediaConfig.tusdUrl)
  const upstream = httpRequest(
    target,
    {
      method: req.method,
      headers: {
        ...req.headers,
        host: target.host,
        'x-forwarded-host': req.headers['x-forwarded-host'] ?? req.headers.host ?? '',
        'x-forwarded-proto': req.headers['x-forwarded-proto'] ?? 'http',
      },
    },
    (upstreamRes) => {
      res.writeHead(upstreamRes.statusCode ?? 502, upstreamRes.headers)
      upstreamRes.pipe(res)
    }
  )
  upstream.on('error', () => {
    if (!res.headersSent) res.writeHead(502, { 'Content-Type': 'text/plain; charset=utf-8' })
    res.end('Service d’upload (tusd) indisponible')
  })
  req.pipe(upstream)
}

const dev = process.env.NODE_ENV !== 'production'
const port = parseInt(process.env.PORT ?? '3000', 10)
const app = next({ dev })
const handle = app.getRequestHandler()

app.prepare().then(() => {
  const server = createServer((req, res) => {
    if (req.url?.startsWith(MEDIA_UPLOAD_PATH)) {
      proxyToTusd(req, res)
      return
    }
    // The third (parsedUrl) argument is optional — Next parses req.url itself when omitted.
    // Passing it via the legacy `url.parse()` triggers Node's DEP0169 warning for no benefit here.
    handle(req, res)
  })

  // `noServer: true` is required: attaching a ws.WebSocketServer directly to `server` (via
  // `{ server }`) makes it the ONLY 'upgrade' listener, which silently swallows every upgrade
  // request that isn't ours — including Next's own HMR websocket (/_next/webpack-hmr). That
  // breaks Fast Refresh (forcing full-page reloads) and can leave the client desynced enough
  // that event handlers stop firing. Instead we handle 'upgrade' ourselves below and forward
  // anything that isn't our terminal path to Next's upgrade handler.
  const wss = new WebSocketServer({ noServer: true })
  const nextUpgradeHandler = app.getUpgradeHandler()

  server.on('upgrade', (req, socket, head) => {
    const { pathname } = new URL(req.url!, 'http://localhost')
    if (pathname === TERMINAL_WS_PATH) {
      authenticateUpgrade(req)
        .then((userId) => {
          if (!userId) {
            socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n')
            socket.destroy()
            return
          }
          upgradeUsers.set(req, userId)
          wss.handleUpgrade(req, socket, head, (ws) => wss.emit('connection', ws, req))
        })
        .catch(() => socket.destroy())
    } else {
      nextUpgradeHandler(req, socket, head).catch(() => socket.destroy())
    }
  })

  wss.on('connection', async (ws: WebSocket, req) => {
    const url = new URL(req.url!, 'http://localhost')
    const sessionId = url.searchParams.get('sessionId')

    if (!sessionId) {
      ws.close(1008, 'sessionId required')
      return
    }

    const session = sessions.get(sessionId)
    // Same answer for "unknown" and "someone else's": don't reveal which sessions exist.
    if (!session || session.ownerId !== upgradeUsers.get(req)) {
      ws.close(1008, 'Session introuvable')
      return
    }

    // The session could be a lab or a TP — EXPIRE is a no-op on a key that doesn't exist, so
    // refreshing both is harmless and avoids needing to know which type this session is.
    await cacheService.expire(CACHE_KEYS.labSession(sessionId), CACHE_TTL.labSession)
    await cacheService.expire(CACHE_KEYS.tpSession(sessionId), CACHE_TTL.tpSession)
    if (session.kind === 'tp' && session.tpId) {
      await cacheService.expire(CACHE_KEYS.tpUserSession(session.ownerId, session.tpId), CACHE_TTL.tpSession)
      await cacheService.expire(CACHE_KEYS.tpActiveSessions, CACHE_TTL.tpSession)
    }

    // `docker exec` spawns the LOCAL `docker` CLI on the host running this server, not a shell
    // inside the container — so `cwd` here would set the working directory for that host-side
    // process, not the container's. On Windows there is no `/root`, which makes node-pty's
    // CreateProcess call fail *synchronously* with error 267 ("invalid directory"). Since this ran
    // unguarded, the exception aborted the handler before `term.onData`/`ws.on('message')` were
    // ever wired up — the socket stayed open (greeting already sent) but the terminal was dead:
    // nothing typed ever reached anything. Dropping `cwd` (docker exec sets its own inside the
    // container) and wrapping the spawn fixes it and surfaces future failures instead of hiding them.
    const statusMarker = `\x1b]777;nyx-status-${randomUUID()};`
    let term: pty.IPty
    try {
      term = pty.spawn(
        'docker',
        [
          'exec',
          '-it',
          '-e',
          `PROMPT_COMMAND=printf "\\033]777;${statusMarker.slice(6)}%s\\007" "$?"`,
          '-e',
          'PS1=\\[\\e[1;31m\\]\\u@\\h\\[\\e[0m\\]:\\[\\e[1;34m\\]\\w\\[\\e[0m\\]\\$ ',
          session.kaliId,
          'bash',
          '--noprofile',
          '--norc',
          '-i',
        ],
        {
          name: 'xterm-256color',
          cols: parseInt(url.searchParams.get('cols') ?? '120'),
          rows: parseInt(url.searchParams.get('rows') ?? '40'),
          env: { ...process.env, TERM: 'xterm-256color', COLORTERM: 'truecolor' } as { [key: string]: string },
        }
      )
    } catch (err) {
      console.error('[Terminal] Failed to spawn docker exec:', err)
      ws.send(`\r\n\x1b[31m[Nyx]\x1b[0m Impossible de démarrer le terminal : ${(err as Error).message}\r\n`)
      ws.close(1011, 'pty spawn failed')
      return
    }

    const promptMarker = statusMarker
    let ptyOutputBuffer = ''
    let activeCommand: PendingCommandLog | null = null
    const queuedCommands: PendingCommandLog[] = []

    const appendOutput = (output: string): void => {
      if (activeCommand) activeCommand.output = `${activeCommand.output}${output}`.slice(-MAX_COMMAND_OUTPUT_CHARS * 2)
    }

    const finishCommand = (exitCode: number): void => {
      const finished = activeCommand
      activeCommand = queuedCommands.shift() ?? null
      if (!finished) return
      void finished.entryId
        .then(async (id) => {
          if (!id) return
          const repo = await getCommandLogRepo()
          await repo.saveResult(id, sanitizeCommandOutput(finished.output), exitCode)
        })
        .catch((err) => console.error('[CommandLog] Failed to persist command result:', err))
    }

    const capturePtyOutput = (data: string): void => {
      ptyOutputBuffer += data
      while (ptyOutputBuffer.length > 0) {
        const markerIndex = ptyOutputBuffer.indexOf(promptMarker)
        if (markerIndex === -1) {
          let keepLength = Math.min(ptyOutputBuffer.length, promptMarker.length - 1)
          while (keepLength > 0 && !promptMarker.startsWith(ptyOutputBuffer.slice(-keepLength))) keepLength--
          appendOutput(ptyOutputBuffer.slice(0, ptyOutputBuffer.length - keepLength))
          ptyOutputBuffer = keepLength > 0 ? ptyOutputBuffer.slice(-keepLength) : ''
          return
        }

        appendOutput(ptyOutputBuffer.slice(0, markerIndex))
        const statusStart = markerIndex + promptMarker.length
        const statusEnd = ptyOutputBuffer.indexOf('\x07', statusStart)
        if (statusEnd === -1) {
          ptyOutputBuffer = ptyOutputBuffer.slice(markerIndex)
          return
        }

        const status = ptyOutputBuffer.slice(statusStart, statusEnd)
        ptyOutputBuffer = ptyOutputBuffer.slice(statusEnd + 1)
        if (/^\d+$/.test(status)) finishCommand(Number(status))
      }
    }

    term.onData((data) => {
      capturePtyOutput(data)
      if (ws.readyState === WebSocket.OPEN) ws.send(data)
    })

    term.onExit(({ exitCode }) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(`\r\n\x1b[31m[Nyx]\x1b[0m Session terminal terminée (code ${exitCode}).\r\n`)
      }
    })

    const lineBuffer = createLineBuffer()

    ws.on('message', (data: Buffer) => {
      try {
        const msg = JSON.parse(data.toString())
        if (msg.type === 'resize') {
          term.resize(msg.cols, msg.rows)
          return
        }
      } catch {}
      const text = data.toString()
      for (const command of lineBuffer.feed(text)) {
        const entryId = getCommandLogRepo()
          .then((repo) => repo.create(sessionId, command))
          .then((entry) => entry.id)
          .catch((err) => {
            console.error('[CommandLog] Failed to persist command:', err)
            return null
          })
        const pending = { entryId, output: '' }
        if (activeCommand) queuedCommands.push(pending)
        else activeCommand = pending
      }
      term.write(text)
    })

    ws.on('close', () => term.kill())
    ws.on('error', () => term.kill())

    const timeout = setTimeout(
      () => {
        ws.close(1001, 'Session timeout')
        term.kill()
        if (session.kind === 'tp') {
          void dockerLabService.stopTPEnvironment(sessionId).catch((error) => {
            console.error('[Terminal] Failed to stop expired TP session:', error)
          })
        }
      },
      labConfig.sessionTimeoutHours * 3600 * 1000
    )

    ws.on('close', () => clearTimeout(timeout))
  })

  server.listen(port, () => {
    console.log(`> Nyx ready on http://localhost:${port}`)
    console.log(`> WebSocket terminal on ws://localhost:${port}${TERMINAL_WS_PATH}`)
  })

  const shutdown = (): void => {
    console.log('> Shutting down...')
    server.close()
    process.exit(0)
  }
  process.on('SIGTERM', shutdown)
  process.on('SIGINT', shutdown)
})
