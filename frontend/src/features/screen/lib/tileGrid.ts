// How the overview screen lays out its tiles. The stage has a fixed size, so the grid is plain arithmetic.

/** The room the tiles share on the 1920×1080 stage, below the header. */
export const GRID = { width: 1808, height: 880, gap: 24 }

/** More tiles than this would be too small to read from across a room. */
export const MAX_TILES = 12

export type TileGrid = { columns: number; rows: number; tileWidth: number; tileHeight: number }

/** Up to three tiles stand side by side, four make a square, more fill rows of three, then of four. */
export function tileGrid(count: number): TileGrid {
  const tiles = Math.min(Math.max(count, 1), MAX_TILES)
  const columns = tiles <= 3 ? tiles : tiles === 4 ? 2 : tiles <= 6 ? 3 : 4
  const rows = Math.ceil(tiles / columns)
  return {
    columns,
    rows,
    tileWidth: (GRID.width - (columns - 1) * GRID.gap) / columns,
    tileHeight: (GRID.height - (rows - 1) * GRID.gap) / rows,
  }
}

/** The width a design's results column is drawn for; in a tile it is scaled as a whole. */
export const COLUMN_WIDTH = 420

/**
 * How much the results column is magnified in a tile's body. It fills the body's width, but:
 * it is not magnified so far that less than `minShown` px of its height stay visible (a tall tile shows
 * more than a headline), and it is never shrunk below its own size to show more (a low tile shows the
 * top of the column, readable, rather than all of it, tiny).
 */
export function columnScale(bodyWidth: number, bodyHeight: number, minShown: number): number {
  const fillsWidth = bodyWidth / COLUMN_WIDTH
  return Math.max(Math.min(fillsWidth, bodyHeight / minShown), Math.min(fillsWidth, 1))
}
