#!/usr/bin/env node
const { fetchVisitorData } = require('../lib/workflow')
const { formatError } = require('../lib/utils')
const fs = require('fs/promises')
const path = require('path')

const OUT_DIR = path.join(__dirname, '..', 'output')

;(async () => {
  try {
    const visitorData = await fetchVisitorData()
    await fs.mkdir(OUT_DIR, { recursive: true })
    await fs.writeFile(path.join(OUT_DIR, 'latest_result.json'), JSON.stringify({ visitorData }, null, 2))
    await fs.writeFile(path.join(OUT_DIR, 'status.txt'), `fetch-ok ${new Date().toISOString()}`)
    console.log(JSON.stringify({ visitorData }))
    process.exit(0)
  } catch (err) {
    await fs.mkdir(OUT_DIR, { recursive: true })
    await fs.writeFile(path.join(OUT_DIR, 'status.txt'), `fetch-error ${String(err)}`)
    console.error(JSON.stringify({ error: formatError(err) }))
    process.exit(1)
  }
})()
