/**
 * 认证相关API
 */
import request from './index'
import type { LoginResult, User } from '../types'

/** 登录请求参数 */
export interface LoginPayload {
  username: string
  password: string
}

/** 用户登录 */
export function login(data: LoginPayload) {
  return request.post<LoginResult>('/auth/login', data)
}

/** 获取当前用户信息 */
export function getUserInfo() {
  return request.get<User>('/auth/info')
}
