#!/usr/bin/env node
const http = require('http')
const url = require('url')
const fs = require('fs/promises')
const path = require('path')
const { spawn } = require('child_process')

const BASE_DIR = path.join(__dirname, '..')
const OUT_DIR = path.join(BASE_DIR, 'output')
const PORT = process.env.PORT ? Number(process.env.PORT) : 3000
const SECRET = process.env.WEBHOOK_SECRET || 'REPLACE_ME'

let running = false

const readFileSafe = async (p) => {
  try {
    return await fs.readFile(p, 'utf8')
  } catch (err) {
    return null
  }
}

const runGenerate = (onExit) => {
  if (running) return false
  running = true
  const child = spawn(process.execPath, [path.join(BASE_DIR, 'scripts', 'run_local_generate.js')], { cwd: BASE_DIR, stdio: 'ignore' })
  child.on('exit', (code) => {
    running = false
    if (onExit) onExit(code)
  })
  child.on('error', (err) => {
    running = false
    if (onExit) onExit(1, err)
  })
  return true
}

const server = http.createServer(async (req, res) => {
  const parsed = url.parse(req.url, true)
  const pathname = parsed.pathname || ''
  // Simple auth: header x-api-key OR ?secret=...
  const key = req.headers['x-api-key'] || parsed.query.secret || ''
  if (pathname === '/generate' && req.method === 'POST') {
    if (!key || key !== SECRET) {
      res.writeHead(401, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ error: 'unauthorized' }))
      return
    }
    const wait = parsed.query.wait === '1' || parsed.query.wait === 'true'
    if (!runGenerate((code, err) => {})) {
      res.writeHead(409, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ status: 'already-running' }))
      return
    }
    if (wait) {
      // wait for completion by polling the status file
      const check = async () => {
        const status = await readFileSafe(path.join(OUT_DIR, 'status.txt'))
        if (!status) {
          setTimeout(check, 500)
          return
        }
        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ status: status.trim() }))
      }
      check()
    } else {
      res.writeHead(202, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ status: 'accepted' }))
    }
    return
  }

  if (pathname === '/status' && req.method === 'GET') {
    const status = await readFileSafe(path.join(OUT_DIR, 'status.txt'))
    if (!status) {
      res.writeHead(204)
      res.end()
      return
    }
    res.writeHead(200, { 'Content-Type': 'text/plain' })
    res.end(status)
    return
  }

  if (pathname === '/latest' && req.method === 'GET') {
    const json = await readFileSafe(path.join(OUT_DIR, 'latest_result.json'))
    if (!json) {
      res.writeHead(404, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ error: 'not-found' }))
      return
    }
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(json)
    return
  }

  // default: show simple help
  res.writeHead(200, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify({ endpoints: ['/generate POST?secret=...', '/status GET', '/latest GET'] }))
})

server.listen(PORT, () => {
  console.log(`webhook-runner listening on port ${PORT}`)
  console.log(`provide WEBHOOK_SECRET via env; current value: ${SECRET === 'REPLACE_ME' ? '<replace-me>' : '<set>'}`)
})
