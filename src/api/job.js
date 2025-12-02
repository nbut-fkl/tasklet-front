import request from '../utils/request'

// 分组
export const groupApi = {
    // 列表
    list(data) {
        return request.post('/job/projectGroups/list', data)
    },
    add(data){
        return request.post('/job/projectGroups/add', data)
    }
}

// 项目
export const projectApi = {
    // 列表
    list(data) {
        return request.post('/job/projects/list', data)
    },
    add(data){
        return request.post('/job/projects/add', data)
    }
}

// 任务
export const scheduledApi = {
    // 列表
    list(data) {
        return request.post('/job/scheduled/list', data)
    },
    // 详情
    detail(id) {
        return request.post(`/job/scheduled/detail/${id}`)
    },
    add(data){
        return request.post('/job/scheduled/add', data)
    },
    update(data){
        return request.post('/job/scheduled/update', data)
    },
    handleOne(data){
        return request.post('/job/scheduled/handleOne', data) 
    },
    nextTriggerTime(jobId){
        return request.post(`/job/scheduled/nextTriggerTime/${jobId}`) 
    },
    delete(jobId){
        return request.post(`/job/scheduled/delete/${jobId}`)
    },
    noticeConfig(){
        return request.post('/job/scheduled/noticeConfig')
      }
}

// 执行器
export const executorApi = {
    // 列表
    list(data) {
        return request.post('/job/executor/list', data)
    },
    add(data){
        return request.post('/job/executor/add', data)
    }
}


// 执行记录
export const handlerApi = {
    // 列表
    list(data) {
        return request.post('/job/handler/list', data)
    }
}