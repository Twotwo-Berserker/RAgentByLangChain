/**
 * Axios实例配置
 * 设置baseURL、请求拦截器（自动携带Token）和响应拦截器（统一错误处理）
 */
import axios, { type AxiosRequestConfig } from 'axios'
import { ElMessage } from 'element-plus'
import router from '../router'
import type { ApiResponse } from '../types'

// 创建axios实例
const instance = axios.create({
  baseURL: '/api',
  timeout: 60000
})

// 请求拦截器：自动携带Token
instance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// 响应拦截器：统一处理错误
instance.interceptors.response.use(
  (response) => {
    const res = response.data as ApiResponse
    if (res.code === 200) {
      // 拦截器直接把业务数据返回给调用方
      return res as unknown as typeof response
    }
    // Token过期或未登录，跳转登录页
    if (res.code === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('userInfo')
      router.push('/login')
      ElMessage.error(res.message || '登录已过期')
      return Promise.reject(new Error(res.message))
    }
    ElMessage.error(res.message || '请求失败')
    return Promise.reject(new Error(res.message))
  },
  (error) => {
    ElMessage.error(error.message || '网络异常')
    return Promise.reject(error)
  }
)

/**
 * 对 axios 实例的薄封装
 * 响应拦截器已经把 AxiosResponse 解包成 ApiResponse，这里补齐泛型，
 * 让各 API 模块可以直接拿到带类型的 data
 */
const request = {
  get<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    return instance.get(url, config) as unknown as Promise<ApiResponse<T>>
  },
  post<T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    return instance.post(url, data, config) as unknown as Promise<ApiResponse<T>>
  },
  put<T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    return instance.put(url, data, config) as unknown as Promise<ApiResponse<T>>
  },
  delete<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    return instance.delete(url, config) as unknown as Promise<ApiResponse<T>>
  }
}

export default request
