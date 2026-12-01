// The folder rules of the frontend, as a test. It reads the source files as text: where they are,
// what they import and what they export.
//
//   api/                request function and the generated client
//   app/                the two apps: which page answers which address
//   features/<name>/    what every challenge has in common: components/, hooks/, lib/
//   challenge-types/<type>/                  one folder per challenge type, named as the API names it:
//       type.ts, desk.ts                     what the pages and the desk need to know about the type
//       components/, hooks/, lib/            what the designs of the type share
//       designs/<design>/                    one folder per design, named as the API names it:
//           Page.tsx, Screen.tsx, Results.tsx    the views it brings (any of the three)
//           components/, hooks/, lib/
//   shared/             ui/, hooks/, lib/: used by several of the above, knows none of them
//
// A new type or design is a new folder. Nothing lists them; the features find them by their place.

import { describe, expect, it } from 'vitest'

const sources = import.meta.glob<string>(['./**/*.ts', './**/*.tsx', '!./api/generated/**'], { query: '?raw', import: 'default', eager: true })

type Source = { path: string; text: string }
const files: Source[] = Object.entries(sources).map(([path, text]) => ({ path: path.replace(/^\.\//, ''), text }))

const KINDS = ['components', 'hooks', 'lib'] // the folders every feature, type and design may have
const TYPE_FILES = ['type.ts', 'desk.ts'] // what a challenge type states about itself
const VIEW_FILES = ['Page.tsx', 'Screen.tsx', 'Results.tsx'] // the views a design can bring

const isTest = (path: string) => path.endsWith('.test.ts')
const folderOf = (path: string) => path.split('/').slice(0, -1).join('/')
const fileName = (path: string) => path.split('/').slice(-1)[0]
const baseName = (path: string) => fileName(path).replace(/\.tsx?$/, '')

/** Where a file of a challenge type stands: its type, its design (if it belongs to one) and the rest of its path. */
function inType(path: string): { type: string; design: string | null; rest: string[] } | null {
  const [area, type, ...below] = path.split('/')
  if (area !== 'challenge-types') return null
  return below[0] === 'designs' ? { type, design: below[1] ?? '', rest: below.slice(2) } : { type, design: null, rest: below }
}

/** The file a challenge type or a design is found by, rather than imported by its name. */
const isEntry = (path: string) => {
  const place = inType(path)
  return place !== null && place.rest.length === 1 && (place.design === null ? TYPE_FILES : VIEW_FILES).includes(place.rest[0])
}

/** components | hooks | lib (or ui in shared/): the kind of folder a file is in. Undefined for entries and the apps. */
function kindOf(path: string): string | undefined {
  if (path.startsWith('features/')) return path.split('/')[2]
  if (path.startsWith('shared/')) return path.split('/')[1]
  return inType(path)?.rest.slice(-2, -1)[0]
}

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
    const file = { path: 'features/screen/components/Stage.tsx', text: "import { a } from '../lib/phone'\nimport type { B } from '../../../api/http'\nimport './x.css'\nconst c = import('./Lazy')" }
    expect(imports(file)).toEqual(['features/screen/lib/phone', 'api/http', 'features/screen/components/x.css', 'features/screen/components/Lazy'])
  })

  it('do not take the patterns that find types and designs for imports', () => {
    const file = { path: 'features/challenges/lib/designFiles.ts', text: "export const FILES = import.meta.glob<Module>('../../../challenge-types/*/designs/*/Page.tsx')" }
    expect(imports(file)).toEqual([])
  })

  it('tell value exports from type exports', () => {
    const text = "export type A = string\nexport interface B {}\nexport function C() {}\nexport const d = 1\nexport type { E } from './e'\nexport { f, g as h }\nexport default function I() {}"
    expect(valueExports(text)).toEqual(['C', 'd', 'I', 'f', 'h'])
  })

  it('know where a file of a challenge type stands', () => {
    expect(inType('challenge-types/poll/type.ts')).toEqual({ type: 'poll', design: null, rest: ['type.ts'] })
    expect(inType('challenge-types/poll/designs/default/components/Bars.tsx')).toEqual({ type: 'poll', design: 'default', rest: ['components', 'Bars.tsx'] })
    expect(inType('features/desk/lib/deskTypes.ts')).toBeNull()
    expect(isEntry('challenge-types/poll/designs/default/Page.tsx')).toBe(true)
    expect(isEntry('challenge-types/poll/desk.ts')).toBe(true)
    expect(isEntry('challenge-types/poll/components/Page.tsx')).toBe(false)
  })

  it('see the whole source tree', () => {
    expect(files.length).toBeGreaterThan(80)
    expect(files.some((f) => f.path === 'features/desk/components/DeskPage.tsx')).toBe(true)
    expect(files.some((f) => f.path === 'challenge-types/check-in/designs/default/Page.tsx')).toBe(true)
    expect(files.some((f) => f.path.startsWith('api/generated/'))).toBe(false)
  })
})

describe('where files live', () => {
  it('has only known folders and the entry points at the top of src/', () => {
    const top = new Set(files.map((f) => (f.path.includes('/') ? `${f.path.split('/')[0]}/` : f.path)))
    // (this test file is at the top too; a module does not find itself)
    expect([...top].sort()).toEqual(['admin.tsx', 'api/', 'app/', 'challenge-types/', 'features/', 'main.tsx', 'shared/'])
  })

  it('gives every feature the same folders and nothing next to them', () => {
    expect(violations(({ path }) => (path.startsWith('features/') && (!KINDS.includes(path.split('/')[2]) || path.split('/').length !== 4) ? path : null))).toEqual([])
  })

  it('gives shared/ the folders ui, hooks and lib', () => {
    const allowed = ['ui', 'hooks', 'lib']
    expect(violations(({ path }) => (path.startsWith('shared/') && (!allowed.includes(path.split('/')[1]) || path.split('/').length !== 3) ? path : null))).toEqual([])
  })

  it('gives every challenge type and every design its entries, the same folders, and nothing else', () => {
    const misplaced = violations(({ path }) => {
      const place = inType(path)
      if (place === null || isEntry(path)) return null
      return place.rest.length === 2 && KINDS.includes(place.rest[0]) ? null : path
    })
    expect(misplaced).toEqual([])
  })

  it('lets every challenge type say what the pages and the desk need to know about it', () => {
    const types = [...new Set(files.map((f) => inType(f.path)?.type).filter((type) => type !== undefined))]
    expect(types.length).toBeGreaterThan(0)
    const missing = types.flatMap((type) => TYPE_FILES.map((file) => `challenge-types/${type}/${file}`)).filter((path) => !files.some((f) => f.path === path))
    expect(missing).toEqual([])
  })

  it('puts components into components/ and ui/, hooks into hooks/, and everything else into lib/', () => {
    const misplaced = violations(({ path }) => {
      const kind = kindOf(path)
      if (kind === undefined || isEntry(path)) return null
      const isComponentFolder = kind === 'components' || kind === 'ui'
      if (path.endsWith('.tsx') !== isComponentFolder) return path
      if (kind === 'hooks' && !/^use[A-Z]/.test(fileName(path))) return path
      return null
    })
    expect(misplaced).toEqual([])
  })

  it('has no index files that re-export a folder', () => {
    // they would pull the desk into the public pages, and every design into every page
    expect(violations(({ path }) => (/^index\.tsx?$/.test(fileName(path)) ? path : null))).toEqual([])
  })

  it('has no catch-all module names and no demo data', () => {
    expect(violations(({ path }) => (/^(utils?|helpers?|misc|common|mocks?)$/i.test(baseName(path)) || /\/(mocks?|demo)\//.test(path) ? path : null))).toEqual([])
  })
})

describe('who may import whom', () => {
  const importsFrom = (file: Source, area: string) => imports(file).some((target) => target === area || target.startsWith(`${area}/`))

  it('keeps shared/ and api/ free of everything built on them', () => {
    const upwards = violations((file) =>
      (file.path.startsWith('shared/') || file.path.startsWith('api/')) && ['features', 'app', 'challenge-types'].some((area) => importsFrom(file, area)) ? file.path : null,
    )
    expect(upwards).toEqual([])
  })

  it('lets only the two entry points import the apps that put everything together', () => {
    expect(violations((file) => (file.path.includes('/') && !file.path.startsWith('app/') && importsFrom(file, 'app') ? file.path : null))).toEqual([])
  })

  it('lets nobody import a challenge type by its name: types and designs are found by their place', () => {
    const direct = violations((file) => (!file.path.startsWith('challenge-types/') && !isTest(file.path) && importsFrom(file, 'challenge-types') ? file.path : null))
    expect(direct).toEqual([])
  })

  it('keeps challenge types apart, designs apart, and what a type shares free of its designs', () => {
    const crossing = violations((file) => {
      const from = inType(file.path)
      if (from === null) return null
      const wrong = imports(file).find((target) => {
        const to = inType(target)
        if (to === null) return false
        if (to.type !== from.type) return true // another type
        if (to.design !== null && to.design !== from.design) return true // another design, or a design from the type's shared code
        return false
      })
      return wrong ? `${file.path} imports ${wrong}` : null
    })
    expect(crossing).toEqual([])
  })

  it('keeps the quest desk and its sign-in out of the public pages', () => {
    // The desk is for people who signed in. Nothing the public pages load may use it, its API or the
    // sign-in with its access token: not what main.tsx imports, and not what the pages find by its place
    // (the types and the views of their designs). So a visitor's browser never holds that code or sends a token.
    const DESK_ONLY = ['features/desk', 'features/identity', 'features/map', 'api/generated/admin', 'api/generated/identity']
    const found = files.filter((f) => isEntry(f.path) && fileName(f.path) !== 'desk.ts').map((f) => f.path)
    const loaded = new Set<string>()
    const waiting = ['main.tsx', ...found]
    while (waiting.length > 0) {
      const path = waiting.pop()!
      const file = files.find((f) => f.path === path)
      if (file === undefined || loaded.has(path)) continue
      loaded.add(path)
      waiting.push(...imports(file).flatMap((target) => [target, `${target}.ts`, `${target}.tsx`]))
    }
    expect(loaded.size).toBeGreaterThan(40)
    const usesDesk = [...loaded].filter((path) => {
      const file = files.find((f) => f.path === path)!
      return DESK_ONLY.some((area) => path.startsWith(`${area}/`) || importsFrom(file, area))
    })
    expect(usesDesk).toEqual([])
  })

  it('lets only the desk’s map bring the map libraries', () => {
    // Leaflet and MapLibre GL are large and fetch map tiles from another site; features/map is desk-only (see above)
    const usesMapLibrary = violations((file) => (/['"](leaflet|react-leaflet|maplibre-gl|@maplibre\/)[^'"]*['"]/.test(file.text) && !file.path.startsWith('features/map/') ? file.path : null))
    expect(usesMapLibrary).toEqual([])
  })

  it('names other sites in two files only: where the map’s tiles and its address search come from', () => {
    // Everything else the pages load comes from our own site. So the public pages talk to nobody else, and what
    // the desk's map sends elsewhere can be read in these two files.
    const namesAnotherSite = violations((file) => (/https?:\/\//.test(file.text) && !isTest(file.path) ? file.path : null))
    expect(namesAnotherSite.sort()).toEqual(['features/map/lib/geocode.ts', 'features/map/lib/mapStyle.ts'])
  })

  it('lets only the sign-in decide how requests are sent', () => {
    // one place adds the access token (features/identity/lib/signedRequests.ts); nobody else puts in a sender of their own
    const senders = violations((file) => (/\bsendRequestsWith\(/.test(file.text) && !isTest(file.path) ? file.path : null))
    expect(senders.sort()).toEqual(['api/http.ts', 'features/identity/lib/startSession.ts'])
  })
})

describe('one thing per file, named after it', () => {
  it('gives every component a file of its own', () => {
    const wrong = violations(({ path, text }) => {
      const kind = kindOf(path)
      if ((kind !== 'components' && kind !== 'ui') || isEntry(path)) return null
      const exported = valueExports(text)
      return exported.length === 1 && exported[0] === baseName(path) && /^[A-Z]/.test(exported[0]) ? null : `${path} exports ${exported.join(', ') || 'nothing'}`
    })
    expect(wrong).toEqual([])
  })

  it('gives every hook a file of its own', () => {
    const wrong = violations(({ path, text }) => {
      if (kindOf(path) !== 'hooks' || isEntry(path)) return null
      const exported = valueExports(text)
      return exported.length === 1 && exported[0] === baseName(path) ? null : `${path} exports ${exported.join(', ') || 'nothing'}`
    })
    expect(wrong).toEqual([])
  })

  it('gives every entry of a type or design exactly one thing: its default export', () => {
    const wrong = violations(({ path, text }) => {
      if (!isEntry(path)) return null
      const exported = valueExports(text)
      return exported.length === 1 && /^export default /m.test(text) ? null : `${path} exports ${exported.join(', ') || 'nothing'}`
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
