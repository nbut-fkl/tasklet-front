import request from '../utils/request'

// 控制台
export const dashboardApi = {
    // 统计数据
    statistics() {
      return request.post('/dashboard/statistics')
    }
  }
  