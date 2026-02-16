const fs = require('fs/promises')
const path = require('path')
const { generate } = require('../index')
const OUT_DIR = path.join(__dirname, '..', 'output')
const HA_WWW_DIR = process.env.HA_WWW_DIR || null

const writeStatus = async (txt) => {
  await fs.mkdir(OUT_DIR, { recursive: true })
  await fs.writeFile(path.join(OUT_DIR, 'status.txt'), txt)
}

;(async () => {
  try {
    await writeStatus('running')
    const result = await generate()
    await fs.writeFile(path.join(OUT_DIR, 'latest_result.json'), JSON.stringify(result, null, 2))
    await writeStatus(`ok ${new Date().toISOString()}`)
    // If HA_WWW_DIR is provided, mirror outputs to Home Assistant www dir
    if (HA_WWW_DIR) {
      try {
        await fs.mkdir(HA_WWW_DIR, { recursive: true })
        await fs.copyFile(path.join(OUT_DIR, 'latest_result.json'), path.join(HA_WWW_DIR, 'latest_result.json'))
        await fs.copyFile(path.join(OUT_DIR, 'status.txt'), path.join(HA_WWW_DIR, 'status.txt'))
      } catch (copyErr) {
        console.error('Failed to copy outputs to HA_WWW_DIR', copyErr)
      }
    }
    console.log(JSON.stringify({ status: 'ok' }))
    process.exit(0)
  } catch (err) {
    await writeStatus(`error ${String(err)}`)
    console.error(JSON.stringify({ status: 'error', error: String(err) }))
    process.exit(1)
  }
})()
