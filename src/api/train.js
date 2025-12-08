import { get } from './request'

const BASE = '/business/train'
export function queryAllTrains() {
  return get(`${BASE}/query-all`)
}

