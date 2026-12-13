/**
 * 知识库管理API
 */
import request from './index'
import type { KnowledgeBase, PageData } from '../types'

/** 知识库列表查询参数 */
export interface KBListParams {
  page: number
  page_size: number
  keyword?: string
}

/** 知识库新增/编辑数据 */
export interface KBPayload {
  kb_name: string
  description: string
}

/** 获取知识库列表（分页） */
export function getKBList(params: KBListParams) {
  return request.get<PageData<KnowledgeBase>>('/knowledge_base/list', { params })
}

/** 获取所有知识库（不分页） */
export function getAllKB() {
  return request.get<KnowledgeBase[]>('/knowledge_base/all')
}

/** 新增知识库 */
export function createKB(data: KBPayload) {
  return request.post<KnowledgeBase>('/knowledge_base', data)
}

/** 编辑知识库 */
export function updateKB(id: number, data: KBPayload) {
  return request.put<KnowledgeBase>(`/knowledge_base/${id}`, data)
}

/** 删除知识库 */
export function deleteKB(id: number) {
  return request.delete(`/knowledge_base/${id}`)
}
