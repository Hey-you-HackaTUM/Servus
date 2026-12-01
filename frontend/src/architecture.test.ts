// The folder rules of the frontend, as a test (the counterpart of backend/tests/test_architecture.py).
// It reads the source files as text: where they are, what they import and what they export.

import { describe, expect, it } from 'vitest'

const sources = import.meta.glob<string>(['./**/*.ts', './**/*.tsx', '!./api/generated/**'], { query: '?raw', import: 'default', eager: true })

type Source = { path: string; text: string }
const files: Source[] = Object.entries(sources).map(([path, text]) => ({ path: path.replace(/^\.\//, ''), text }))

const isTest = (path: string) => path.endsWith('.test.ts')
const folderOf = (path: string) => path.split('/').slice(0, -1).join('/')
const fileName = (path: string) => path.split('/').slice(-1)[0]
const baseName = (path: string) => fileName(path).replace(/\.tsx?$/, '')

/** The paths (relative to src/) that a file imports from inside the project. */
function imports({ path, text }: Source): string[] {
  const specifiers = [...text.matchAll(/(?:from\s+|import\s+|import\()['"](\.{1,2}\/[^'"]+)['"]/g)].map((m) => m[1])
  return specifiers.map((specifier) => {
    const parts = folderOf(path).split('/').filter(Boolean)
    for (const step of specifier.split('/')) {
      if (step === '..') parts.pop()
      else if (step !== '.') parts.push(step)
    }
    return parts.join('/')
  })
}

/** The names a file exports as values. Types do not count. */
function valueExports(text: string): string[] {
  const declared = [...text.matchAll(/^export\s+(?:default\s+)?(?:async\s+)?(?:function|const|let|class)\s+([A-Za-z0-9_$]+)/gm)].map((m) => m[1])
  const listed = [...text.matchAll(/^export\s+\{([^}]*)\}/gm)].flatMap((m) => m[1].split(',').map((name) => name.trim().split(/\s+as\s+/).slice(-1)[0])).filter(Boolean)
  const defaults = [...text.matchAll(/^export\s+default\s+([A-Za-z0-9_$]+)\s*$/gm)].map((m) => m[1])
  return [...declared, ...listed, ...defaults]
}

const violations = (check: (file: Source) => string | null): string[] => files.map(check).filter((problem): problem is string => problem !== null)

describe('the checks themselves', () => {
  it('resolve relative imports', () => {
    const file = { path: 'features/memes/components/MemeFlow.tsx', text: "import { a } from '../lib/voter'\nimport type { B } from '../../../api/http'\nimport './x.css'\nconst c = import('./Lazy')" }
    expect(imports(file)).toEqual(['features/memes/lib/voter', 'api/http', 'features/memes/components/x.css', 'features/memes/components/Lazy'])
  })

  it('tell value exports from type exports', () => {
    const text = "export type A = string\nexport interface B {}\nexport function C() {}\nexport const d = 1\nexport type { E } from './e'\nexport { f, g as h }\nexport default function I() {}"
    expect(valueExports(text)).toEqual(['C', 'd', 'I', 'f', 'h'])
  })

  it('see the whole source tree', () => {
    expect(files.length).toBeGreaterThan(100)
    expect(files.some((f) => f.path === 'features/quests/components/DashboardPage.tsx')).toBe(true)
    expect(files.some((f) => f.path.startsWith('api/generated/'))).toBe(false)
  })
})

describe('where files live', () => {
  it('has only known folders and the entry points at the top of src/', () => {
    const top = new Set(files.map((f) => (f.path.includes('/') ? `${f.path.split('/')[0]}/` : f.path)))
    // (this test file is at the top too; a module does not find itself)
    expect([...top].sort()).toEqual(['admin.tsx', 'api/', 'app/', 'features/', 'main.tsx', 'shared/'])
  })

  it('gives every feature the same folders and nothing next to them', () => {
    const allowed = ['components', 'hooks', 'lib', 'mocks']
    expect(violations(({ path }) => (path.startsWith('features/') && !allowed.includes(path.split('/')[2]) ? path : null))).toEqual([])
    expect(violations(({ path }) => (path.startsWith('features/') && path.split('/').length < 4 ? path : null))).toEqual([])
  })

  it('keeps demo data in the quests feature', () => {
    expect(violations(({ path }) => (path.includes('/mocks/') && !path.startsWith('features/quests/mocks/') ? path : null))).toEqual([])
  })

  it('gives shared/ the folders ui, hooks and lib', () => {
    const allowed = ['ui', 'hooks', 'lib']
    expect(violations(({ path }) => (path.startsWith('shared/') && (!allowed.includes(path.split('/')[1]) || path.split('/').length < 3) ? path : null))).toEqual([])
  })

  it('puts components into components/ and ui/, hooks into hooks/, and everything else into lib/ and mocks/', () => {
    const misplaced = violations(({ path }) => {
      if (!path.startsWith('features/') && !path.startsWith('shared/')) return null
      const kind = path.startsWith('shared/') ? path.split('/')[1] : path.split('/')[2]
      const isComponentFolder = kind === 'components' || kind === 'ui'
      if (path.endsWith('.tsx') !== isComponentFolder) return path
      if (kind === 'hooks' && !/^use[A-Z]/.test(fileName(path))) return path
      return null
    })
    expect(misplaced).toEqual([])
  })

  it('has no index files that re-export a folder', () => {
    // they would pull the desk and its styles into the pages that are loaded on demand
    expect(violations(({ path }) => (/^index\.tsx?$/.test(fileName(path)) ? path : null))).toEqual([])
  })

  it('has no catch-all module names', () => {
    expect(violations(({ path }) => (/^(utils?|helpers?|misc|common)$/i.test(baseName(path)) ? path : null))).toEqual([])
  })
})

describe('who may import whom', () => {
  const importsFrom = (file: Source, area: string) => imports(file).some((target) => target === area || target.startsWith(`${area}/`))

  it('keeps shared/ and api/ free of features and of the app', () => {
    const upwards = violations((file) => ((file.path.startsWith('shared/') || file.path.startsWith('api/')) && (importsFrom(file, 'features') || importsFrom(file, 'app')) ? file.path : null))
    expect(upwards).toEqual([])
  })

  it('keeps features free of the app that puts them together', () => {
    expect(violations((file) => (file.path.startsWith('features/') && importsFrom(file, 'app') ? file.path : null))).toEqual([])
  })

  it('lets only the quests feature and tests use the demo data', () => {
    // Exceptions, each with its reason. Remove one when its reason is gone.
    const exceptions: Record<string, string> = {
      'features/tags/components/StickerPage.tsx': 'finds the quest of a scanned tag in the demo quests and falls back to STICKER_QUEST when the backend is down; that lookup was not to be touched in this clean-up',
    }
    const users = violations((file) => {
      const usesMocks = imports(file).some((target) => target.includes('/mocks/'))
      return usesMocks && !file.path.startsWith('features/quests/') && !isTest(file.path) ? file.path : null
    })
    expect(users.sort()).toEqual(Object.keys(exceptions).sort())
  })
})

describe('one thing per file, named after it', () => {
  const inFeaturesOrShared = (path: string) => path.startsWith('features/') || path.startsWith('shared/')

  it('gives every component a file of its own', () => {
    const wrong = violations(({ path, text }) => {
      if (!inFeaturesOrShared(path) || !path.endsWith('.tsx')) return null
      const exported = valueExports(text)
      return exported.length === 1 && exported[0] === baseName(path) && /^[A-Z]/.test(exported[0]) ? null : `${path} exports ${exported.join(', ') || 'nothing'}`
    })
    expect(wrong).toEqual([])
  })

  it('gives every hook a file of its own', () => {
    const wrong = violations(({ path, text }) => {
      if (!inFeaturesOrShared(path) || !path.includes('/hooks/')) return null
      const exported = valueExports(text)
      return exported.length === 1 && exported[0] === baseName(path) ? null : `${path} exports ${exported.join(', ') || 'nothing'}`
    })
    expect(wrong).toEqual([])
  })

  it('keeps unit tests next to what they test', () => {
    const orphans = violations(({ path }) => {
      if (!isTest(path)) return null
      const tested = path.replace(/\.test\.ts$/, '.ts')
      return files.some((f) => f.path === tested) ? null : path
    })
    expect(orphans).toEqual([])
  })
})
