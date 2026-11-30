import type { FeatureCollection, MultiPolygon } from 'geojson'

// Static snapshots of City of Munich open data, created by backend/scripts/fetch_open_data.py.

export type DistrictProps = { id: string; name: string }
export type OpenPoint = { name: string; lat: number; lng: number; district?: string }

export type OpenData = {
  districts: FeatureCollection<MultiPolygon, DistrictProps> | null
  ratschbankerl: OpenPoint[]
  fountains: OpenPoint[]
}
