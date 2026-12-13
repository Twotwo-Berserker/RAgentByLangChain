/**
 * 问答对话API
 */
import request from './index'
import { ElMessage } from 'element-plus'
import router from '../router'
import type { AskResult, ChatHistory, PageData, SourceDoc } from '../types'

/** 提问参数 */
export interface AskPayload {
  question: string
  kb_id: number
  session_id?: string
}

/** 流式问答回调 */
export interface AskStreamHandlers {
  onSources?: (sources: SourceDoc[]) => void
  onToken?: (token: string) => void
}

/** 反馈提交参数 */
export interface FeedbackPayload {
  chat_id: number
  feedback: number
  comment?: string
}

/** 反馈提交结果 */
export interface FeedbackResult {
  feedback: number
  feedback_comment: string
}

/** 对话历史查询参数 */
export interface ChatHistoryParams {
  page: number
  page_size: number
  kb_id?: number
  feedback?: number
  user_id?: number
}

/** 带有后端错误码的异常 */
export interface ServerError extends Error {
  code?: number
  fromServer?: boolean
}

/** NDJSON 流中的单个事件 */
interface StreamEvent {
  type?: 'sources' | 'token' | 'done' | 'error'
  data?: unknown
  code?: number
  message?: string
}

/** 发送问题（RAG问答） */
export function askQuestion(data: AskPayload) {
  return request.post<AskResult>('/chat/ask', data, {
    timeout: 3600000
  })
}

/**
 * 流式问答
 * 使用 fetch 读取 NDJSON 流，逐行解析后端事件：
 *  - sources: 参考来源
 *  - token: 回答片段
 *  - done: 完成（携带最终 answer/source_docs/session_id/chat_id）
 *  - error: 出错
 * @param data 请求参数 { question, kb_id, session_id }
 * @param handlers 回调 { onSources, onToken }
 * @returns resolve 为 done 事件的 data
 */
export async function askQuestionStream(
  data: AskPayload,
  { onSources, onToken }: AskStreamHandlers = {}
): Promise<AskResult> {
  const token = localStorage.getItem('token')
  const res = await fetch('/api/chat/ask/stream', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: JSON.stringify(data)
  })

  // 网关级错误（非 200 的 HTTP 响应），解析统一错误结构
  if (!res.ok) {
    let message = '网络异常'
    try {
      const body = (await res.json()) as { message?: string }
      message = body.message || message
    } catch {
      // 忽略解析失败，使用默认错误信息
    }
    throw new Error(message)
  }

  if (!res.body) throw new Error('响应异常结束')

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let finalData: AskResult | null = null
  let errorMsg: string | null = null
  let errorCode: number | null = null

  const handleLine = (line: string) => {
    let event: StreamEvent
    try {
      event = JSON.parse(line) as StreamEvent
    } catch {
      return
    }

    // 注意：本项目的后端错误响应 HTTP 状态码恒为 200，错误信息在 body.code / body.message 中，
    // 与 NDJSON 事件的区分方式是没有 type 字段。这类响应需要单独识别，否则会被当成
    // 无法解析的事件静默丢弃，用户只能看到"响应异常结束"。
    if (event.type === undefined && event.code !== undefined) {
      if (event.code === 401) {
        // 与 axios 拦截器保持一致：清理登录态并跳转登录页
        localStorage.removeItem('token')
        localStorage.removeItem('userInfo')
        ElMessage.error(event.message || '登录已过期')
        router.push('/login')
      }
      errorCode = event.code
      errorMsg = event.message || '请求失败'
      return
    }

    if (event.type === 'sources') {
      onSources?.(event.data as SourceDoc[])
    } else if (event.type === 'token') {
      onToken?.(event.data as string)
    } else if (event.type === 'done') {
      finalData = event.data as AskResult
    } else if (event.type === 'error') {
      errorMsg = event.data as string
    }
  }

  while (true) {
    const { value, done } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    let idx: number
    while ((idx = buffer.indexOf('\n')) !== -1) {
      const line = buffer.slice(0, idx).trim()
      buffer = buffer.slice(idx + 1)
      if (line) handleLine(line)
    }
  }

  // 处理末尾可能未换行的最后一行
  const rest = buffer.trim()
  if (rest) handleLine(rest)

  if (errorMsg) {
    // 错误信息来自后端（统一错误响应或 error 事件），可直接展示给用户
    const err: ServerError = new Error(errorMsg)
    err.code = errorCode ?? undefined
    err.fromServer = true
    throw err
  }
  if (!finalData) throw new Error('响应异常结束')

  return finalData
}

/**
 * 提交回答反馈（赞 / 踩）
 * @param data { chat_id, feedback: 1|-1|0, comment }
 */
export function submitFeedback(data: FeedbackPayload) {
  return request.post<FeedbackResult>('/chat/feedback', data)
}

/** 获取对话历史列表 */
export function getChatHistory(params: ChatHistoryParams) {
  return request.get<PageData<ChatHistory>>('/chat/history', { params })
}

/** 获取指定会话的对话记录 */
export function getSessionChats(sessionId: string) {
  return request.get<ChatHistory[]>(`/chat/session/${sessionId}`)
}
