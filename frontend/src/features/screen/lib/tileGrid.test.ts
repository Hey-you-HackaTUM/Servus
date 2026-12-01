import { describe, expect, it } from 'vitest'
import { GRID, MAX_TILES, columnScale, tileGrid } from './tileGrid'

describe('tileGrid', () => {
  it('puts up to three tiles side by side', () => {
    expect(tileGrid(1)).toMatchObject({ columns: 1, rows: 1, tileWidth: GRID.width, tileHeight: GRID.height })
    expect(tileGrid(3)).toMatchObject({ columns: 3, rows: 1 })
  })

  it('makes a square of four and rows of three or four of more', () => {
    expect(tileGrid(4)).toMatchObject({ columns: 2, rows: 2 })
    expect(tileGrid(5)).toMatchObject({ columns: 3, rows: 2 })
    expect(tileGrid(6)).toMatchObject({ columns: 3, rows: 2 })
    expect(tileGrid(7)).toMatchObject({ columns: 4, rows: 2 })
    expect(tileGrid(12)).toMatchObject({ columns: 4, rows: 3 })
  })

  it('fills the room exactly, gaps included', () => {
    for (let count = 1; count <= MAX_TILES; count++) {
      const { columns, rows, tileWidth, tileHeight } = tileGrid(count)
      expect(columns * tileWidth + (columns - 1) * GRID.gap).toBeCloseTo(GRID.width, 6)
      expect(rows * tileHeight + (rows - 1) * GRID.gap).toBeCloseTo(GRID.height, 6)
      expect(columns * rows).toBeGreaterThanOrEqual(count)
    }
  })

  it('never plans for more tiles than fit, or for none', () => {
    expect(tileGrid(40)).toEqual(tileGrid(MAX_TILES))
    expect(tileGrid(0)).toEqual(tileGrid(1))
  })
})

describe('columnScale', () => {
  it('fills the width of a tall tile', () => {
    expect(columnScale(630, 900, 420)).toBe(1.5)
  })

  it('magnifies less in a wide tile, so enough of the column stays visible', () => {
    expect(columnScale(1680, 630, 420)).toBe(1.5)
  })

  it('keeps the column at its own size in a low tile instead of shrinking it', () => {
    expect(columnScale(840, 210, 420)).toBe(1)
  })

  it('shrinks the column only as far as a narrow tile demands', () => {
    expect(columnScale(378, 210, 420)).toBe(0.9)
  })
})
