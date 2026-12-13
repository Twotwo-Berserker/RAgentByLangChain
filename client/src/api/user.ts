/**
 * 用户管理API
 */
import request from './index'
import type { PageData, Role, User, UserOption } from '../types'

/** 用户列表查询参数 */
export interface UserListParams {
  page: number
  page_size: number
  keyword?: string
}

/** 新增用户数据 */
export interface CreateUserPayload {
  username: string
  password: string
  nickname: string
  role: Role
  status: number
}

/** 编辑用户数据（密码可选） */
export interface UpdateUserPayload {
  nickname: string
  role: Role
  status: number
  password?: string
}

/** 获取用户列表（分页） */
export function getUserList(params: UserListParams) {
  return request.get<PageData<User>>('/user/list', { params })
}

/** 获取用户下拉选项（仅管理员，用于「按提问者筛选」） */
export function getUserOptions() {
  return request.get<UserOption[]>('/user/options')
}

/** 新增用户 */
export function createUser(data: CreateUserPayload) {
  return request.post<User>('/user', data)
}

/** 编辑用户 */
export function updateUser(id: number, data: UpdateUserPayload) {
  return request.put<User>(`/user/${id}`, data)
}
