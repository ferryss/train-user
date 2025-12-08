import { get } from './request'

const BASE = '/business/station'
export function queryAllStations() {
  return get(`${BASE}/query-all`)
}

