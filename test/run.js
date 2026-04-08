const path = require('path')
const fs = require('fs')
const Module = require('module')

const mockPath = path.join(__dirname, 'wx-server-sdk-mock.js')
const wxMock = require(mockPath)

const originalResolve = Module._resolveFilename
Module._resolveFilename = function (request, parent, ...args) {
  if (request === 'wx-server-sdk') return mockPath
  return originalResolve.call(this, request, parent, ...args)
}

const cfDir = path.join(__dirname, '..', 'cloudfunctions')
const functions = fs.readdirSync(cfDir).filter(d =>
  fs.statSync(path.join(cfDir, d)).isDirectory()
)

let passed = 0
let failed = 0

async function runTests() {
  for (const fn of functions) {
    const fnPath = path.join(cfDir, fn, 'index.js')
    if (!fs.existsSync(fnPath)) {
      console.log(`⚠️  SKIP ${fn}: no index.js`)
      continue
    }

    try {
      delete require.cache[fnPath]
      const mod = require(fnPath)

      if (typeof mod.main !== 'function') {
        console.log(`❌ FAIL ${fn}: exports.main is not a function`)
        failed++
        continue
      }

      const result = await mod.main({
        clothId: 'test-cloth',
        date: '2026-04-10',
        time: '10:00',
        name: 'Test User',
        phone: '13800000000',
        clothName: 'Test Cloth',
        styleId: 'test-style',
        styleName: 'Test Style',
        id: 'test-id',
        status: 'confirmed',
        collection: 'styles',
        cloth: { _id: 'c1', name: 'cloth1', price: 100, images: ['img.jpg'] },
        all: false,
        checkOnly: false,
      }, {})

      if (result !== undefined && result !== null) {
        console.log(`✅ PASS ${fn}: returned ${JSON.stringify(result).slice(0, 80)}`)
        passed++
      } else {
        console.log(`✅ PASS ${fn}: returned (no result)`)
        passed++
      }
    } catch (err) {
      console.log(`❌ FAIL ${fn}: ${err.message}`)
      failed++
    }
  }

  console.log(`\n--- Results: ${passed} passed, ${failed} failed, ${functions.length} total ---`)
  process.exit(failed > 0 ? 1 : 0)
}

runTests()
