import { get } from './request'

const BASE = '/business/daily-train-ticket'

export function queryDailyTrainTicketList(params) {
  return get(`${BASE}/query-list`, params)
}

