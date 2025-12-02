import request from '../utils/request'

// 组织相关API
export const organizationApi = {
  // 创建组织
  create(data) {
    return request.post('/auth/organization/create', data)
  },
  
  // 根据用户名获取组织列表
  listByUsername(data) {
    return request.post('/auth/organization/listByUsername', data)
  }
}

// 用户相关API
export const userApi = {
  // 用户登录
  login(data) {
    return request.post('/auth/user/login', data)
  },
  updatePassword(data) {
    return request.post('/auth/user/updatePassword', data)
  },
  page(data){
    return request.post('/auth/user/page', data)
  },
  create(data){
    return request.post('/auth/user/create', data)
  },
  update(data){
    return request.post('/auth/user/update', data)
  },
  delete(id){
    return request.post(`/auth/user/delete/${id}`)
  },
  logout(id){
    return request.post(`/auth/user/logout/${id}`)
  }
}