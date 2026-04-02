import { processCliArgs, configure, run } from '@japa/runner'
import { assert, apiClient, specReporter } from '@japa/preset-adonis'
import Module from 'module'

/*
 * Patch Node's module loader so that imports ending in `.js` fall back to
 * the corresponding `.ts` file when no real `.js` file exists.  This lets
 * test files use ESM-style `.js` extensions while the source files on disk
 * are TypeScript (compiled in-memory by @adonisjs/require-ts).
 */
const _load = (Module as any)._load.bind(Module)
;(Module as any)._load = function (request: string, parent: any, isMain: boolean) {
  if (request.endsWith('.js')) {
    try {
      return _load(request.slice(0, -3) + '.ts', parent, isMain)
    } catch {}
  }
  return _load(request, parent, isMain)
}

const BASE_URL = `http://localhost:${process.env.PORT || 3333}`

configure({
  ...processCliArgs(process.argv.slice(2)),
  ...{
    suites: [
      {
        name: 'unit',
        files: ['tests/unit/**/*.spec.ts'],
      },
      {
        name: 'functional',
        files: ['tests/functional/**/*.spec.ts'],
        timeout: 30000,
      },
    ],
    plugins: [assert(), apiClient(BASE_URL)],
    reporters: [specReporter()],
    importer: (filePath) => require(filePath),
  },
})

run()
