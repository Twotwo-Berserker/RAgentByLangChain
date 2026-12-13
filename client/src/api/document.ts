/**
 * 文档管理API
 */
import request from './index'
import type { DocumentItem, PageData, VectorizeProgress } from '../types'

/** 文档列表查询参数 */
export interface DocListParams {
  page: number
  page_size: number
  kb_id: number | null
}

/** 文档详情（含向量化进度） */
export interface DocumentDetail extends DocumentItem {
  progress: VectorizeProgress | null
}

/** 获取文档列表（分页） */
export function getDocList(params: DocListParams) {
  return request.get<PageData<DocumentItem>>('/document/list', { params })
}

/** 上传文档（立即返回，向量化在后台进行） */
export function uploadDoc(data: FormData) {
  return request.post<DocumentDetail>('/document/upload', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 300000
  })
}

/** 查询单个文档的处理状态与向量化进度 */
export function getDocStatus(id: number) {
  return request.get<DocumentDetail>(`/document/${id}`)
}

/** 删除文档 */
export function deleteDoc(id: number) {
  return request.delete(`/document/${id}`)
}
