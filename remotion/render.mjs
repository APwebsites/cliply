/**
 * Remotion server-side renderer — frame-accurate animated captions.
 * Called from Python captioner.py via subprocess.
 *
 * Usage:
 *   node remotion/render.mjs <clipAbsPath> <outputAbsPath> <wordsJsonPath>
 *
 * Chrome Headless cannot load file:// video URIs, so we spin up a tiny
 * HTTP file server on a random port, serve the clip from there, then
 * shut it down after rendering.
 */

import { bundle }                        from '@remotion/bundler'
import { renderMedia, selectComposition } from '@remotion/renderer'
import http                               from 'http'
import path                               from 'path'
import fs                                 from 'fs'
import os                                 from 'os'
import { fileURLToPath }                  from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname  = path.dirname(__filename)
const PROJECT_ROOT = path.resolve(__dirname, '..')

// ── Args ─────────────────────────────────────────────────────────────────────
const [,, clipAbsPath, outputAbsPath, wordsJsonPath] = process.argv
if (!clipAbsPath || !outputAbsPath || !wordsJsonPath) {
  process.stderr.write('Usage: node render.mjs <clipAbsPath> <outputAbsPath> <wordsJsonPath>\n')
  process.exit(1)
}

const words = JSON.parse(fs.readFileSync(wordsJsonPath, 'utf8'))
const fps   = 30
const lastEnd        = words.length > 0 ? words[words.length - 1].end : 45
const durationInFrames = Math.ceil((lastEnd + 0.5) * fps)

// ── Tiny HTTP server (serves exactly one file with range-request support) ──────
// Chrome needs byte-range support to seek video to specific frames.
function serveFile(filePath) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      fs.stat(filePath, (err, stat) => {
        if (err) { res.writeHead(404); return res.end() }

        const range = req.headers.range
        if (range) {
          const [startStr, endStr] = range.replace(/bytes=/, '').split('-')
          const start = parseInt(startStr, 10)
          const end   = endStr ? parseInt(endStr, 10) : stat.size - 1
          res.writeHead(206, {
            'Content-Range':  `bytes ${start}-${end}/${stat.size}`,
            'Accept-Ranges':  'bytes',
            'Content-Length': end - start + 1,
            'Content-Type':   'video/mp4',
          })
          fs.createReadStream(filePath, { start, end }).pipe(res)
        } else {
          res.writeHead(200, {
            'Content-Type':   'video/mp4',
            'Content-Length': stat.size,
            'Accept-Ranges':  'bytes',
          })
          fs.createReadStream(filePath).pipe(res)
        }
      })
    })
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }))
  })
}

const clipFilename = path.basename(clipAbsPath)
const { server, port } = await serveFile(clipAbsPath)
const videoUrl = `http://127.0.0.1:${port}/${clipFilename}`
process.stderr.write(`Serving clip at ${videoUrl}\n`)

// ── Bundle (cached) ───────────────────────────────────────────────────────────
const CACHE_FILE = path.join(__dirname, '.bundle-location')
let bundleLocation = null

if (fs.existsSync(CACHE_FILE)) {
  const cached = fs.readFileSync(CACHE_FILE, 'utf8').trim()
  if (fs.existsSync(cached)) {
    bundleLocation = cached
    process.stderr.write(`Using cached bundle\n`)
  }
}

if (!bundleLocation) {
  process.stderr.write('Building Remotion bundle (first run only)...\n')
  bundleLocation = await bundle({
    entryPoint: path.join(__dirname, 'index.ts'),
    webpackOverride: (config) => ({
      ...config,
      resolve: {
        ...config.resolve,
        alias: {
          ...(config.resolve?.alias ?? {}),
          '@': PROJECT_ROOT,
        },
      },
    }),
    onProgress: (p) => process.stderr.write(`\rBundling: ${p}%   `),
  })
  fs.writeFileSync(CACHE_FILE, bundleLocation)
  process.stderr.write(`\nBundle cached\n`)
}

// ── Render ────────────────────────────────────────────────────────────────────
const inputProps = { src: videoUrl, words, fps }

const composition = await selectComposition({
  serveUrl: bundleLocation,
  id: 'ClipComposition',
  inputProps,
})

const concurrency = Math.max(2, Math.floor(os.cpus().length / 2))
process.stderr.write(`Rendering ${durationInFrames} frames @ ${fps}fps (concurrency: ${concurrency})...\n`)

try {
  await renderMedia({
    composition:            { ...composition, durationInFrames },
    serveUrl:               bundleLocation,
    codec:                  'h264',
    outputLocation:         outputAbsPath,
    inputProps,
    concurrency,
    timeoutInMilliseconds:  300_000,
    chromiumOptions: {
      disableWebSecurity: true,
    },
    onProgress: ({ progress }) => {
      process.stderr.write(`\rRendering: ${Math.round(progress * 100)}%   `)
    },
  })
  process.stderr.write('\nDone.\n')
} finally {
  server.close()
}
