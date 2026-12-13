/**
 * 全局类型定义
 * 与后端接口的响应结构保持一致
 */

/** 后端统一响应结构 */
export interface ApiResponse<T = unknown> {
  code: number
  message: string
  data: T
}

/** 分页数据结构 */
export interface PageData<T> {
  list: T[]
  total: number
  page: number
  page_size: number
}

/** 用户角色 */
export type Role = 'admin' | 'user'

/** 用户信息 */
export interface User {
  id: number
  username: string
  nickname: string
  role: Role
  avatar: string | null
  status: number
  create_time: string
  update_time: string
}

/** 用户下拉选项 */
export interface UserOption {
  id: number
  username: string
  nickname: string
}

/** 登录结果 */
export interface LoginResult {
  token: string
  user: User
}

/** 知识库 */
export interface KnowledgeBase {
  id: number
  kb_name: string
  description: string
  creator_id: number
  creator_name: string
  doc_count: number
  status: number
  create_time: string
  update_time: string
}

/** 文档处理状态 */
export type DocStatus = 'uploading' | 'vectorized' | 'failed'

/** 文档信息 */
export interface DocumentItem {
  id: number
  kb_id: number
  kb_name: string
  file_name: string
  file_size: number
  file_type: string
  chunk_count: number
  status: DocStatus
  creator_id: number
  creator_name: string
  create_time: string
}

/** 向量化进度 */
export interface VectorizeProgress {
  done: number
  total: number
  stage: string
  update_time: string
}

/** 参考来源分块 */
export interface SourceDoc {
  index: number
  file_name: string
  doc_id?: number
  chunk_index?: number
  content: string
}

/** 对话历史记录 */
export interface ChatHistory {
  id: number
  user_id: number
  username: string
  kb_id: number
  kb_name: string
  session_id: string
  question: string
  answer: string
  source_docs: SourceDoc[]
  feedback: number
  feedback_comment: string
  feedback_time: string
  create_time: string
}

/** 问答消息（前端展示用） */
export interface ChatMessage {
  role: 'user' | 'ai'
  content: string
  sources?: SourceDoc[]
  kbId?: number
  kbName?: string
  chatId?: number
  feedback?: number
  feedbackComment?: string
}

/** 流式问答完成事件携带的数据 */
export interface AskResult {
  answer: string
  source_docs: SourceDoc[]
  session_id: string
  chat_id: number
  from_cache?: boolean
}

/** 趋势数据项 */
export interface TrendItem {
  date: string
  count: number
}

/** 名称-数值数据项（饼图 / 标签） */
export interface NameValue {
  name: string
  value: number
}

/** 回答反馈统计 */
export interface FeedbackStats {
  like_count: number
  dislike_count: number
  unrated_count: number
  rated_count: number
  like_rate: number
  bad_kb_data: NameValue[]
}

/** 答案缓存统计 */
export interface CacheStats {
  enabled: boolean
  l2_available: boolean
  l1_hit: number
  l2_hit: number
  miss: number
  total: number
  hit_rate: number
  l1_size: number
  l1_maxsize: number
}

/** 首页统计概览 */
export interface OverviewStats {
  user_count: number
  kb_count: number
  doc_count: number
  today_chat_count: number
  trend_data: TrendItem[]
  kb_doc_data: NameValue[]
  feedback_stats: FeedbackStats
  cache_stats: CacheStats
}
