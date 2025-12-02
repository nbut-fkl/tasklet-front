import request from '../utils/request'

// 交换机配置
export const ExchangeApi = {
  // 列表
  list(data) {
    return request.post('/message/exchange/list', data)
  },
  
  // 创建
  add(data) {
    return request.post('/message/exchange/add', data)
  },
  // 删除
  delete(data) {
    return request.post('/message/exchange/delete', data)
  },

  // 发送消息
  sendMessage(data) {
    return request.post('/message/exchange/sendMessage', data)
  }
}

// 队列配置
export const QueueApi = {
  // 列表
  list(data) {
    return request.post('/message/queue/list', data)
  },
  
  // 创建
  add(data) {
    return request.post('/message/queue/add', data)
  },
  // 删除
  delete(data) {
    return request.post('/message/queue/delete', data)
  },

  // 发送消息
  sendMessage(data) {
    return request.post('/message/queue/sendMessage', data)
  },
  
  // 消息列表
  messageList(data){
    return request.post('/message/queue/messageList', data)
  }
}


// 交换机-队列绑定关系配置
export const BindApi = {
  // 列表
  list(data) {
    return request.post('/message/bind/list', data)
  },
  
  // 创建
  add(data) {
    return request.post('/message/bind/add', data)
  },
  
  // 删除
  delete(data) {
    return request.post('/message/bind/delete', data)
  },
}
