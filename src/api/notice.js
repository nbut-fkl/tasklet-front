import request from '../utils/request'


// 通知配置相关
export const noticeConfigApi = {
  // 列表
  list(data) {
    return request.post('/notice/config/list', data)
  },
  addOrUpdate(data){
    return request.post('/notice/config/addOrUpdate', data)
  },
  getEnumData(){
    return request.post('/notice/config/enumData')
  }
}

// 钉钉配置相关
export const noticeDingConfigApi = {
  page(data){
    return request.post('/notice/dingConfig/page',data)
  },
  list(){
    return request.post('/notice/dingConfig/list')
  },
  add(data){
    return request.post('/notice/dingConfig/add',data)
  },
  update(data){
    return request.post('/notice/dingConfig/update',data)
  },
  delete(id){
    return request.post(`/notice/dingConfig/delete/${id}`)
  }
}

// 通知记录相关
export const noticeRecordApi = {
  // 列表
  page(data) {
    return request.post('/notice/record/page', data)
  },
  // 获得枚举
  getEnum(){
    return request.get('/notice/record/enum')
  }
}