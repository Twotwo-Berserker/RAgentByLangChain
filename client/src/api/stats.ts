/**
 * 统计数据API
 */
import request from './index'
import type { OverviewStats } from '../types'

/** 获取首页统计概览 */
export function getOverview() {
  return request.get<OverviewStats>('/stats/overview')
}
