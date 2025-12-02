<template>
  <div class="executors">
    <el-breadcrumb class="breadcrumb" separator="/">
      <el-breadcrumb-item
        v-for="(item, index) in breadcrumbList"
        :key="index"
        @click="handleBreadcrumbClick(index)"
        :class="{ 'breadcrumb-clickable': index < breadcrumbList.length - 1 }"
      >
        {{ item.name }}
      </el-breadcrumb-item>
    </el-breadcrumb>

    <GroupsView v-if="currentView === 'groups'" @enter-group="onEnterGroup" />

    <ProjectsView
      v-else-if="currentView === 'projects'"
      :group-id="selectedGroup?.id"
      @enter-project="onEnterProject"
      @back-to-groups="onBackToGroups"
    />

    <TasksView
      v-else-if="currentView === 'tasks'"
      :project-id="selectedProject?.id"
      @back-to-projects="onBackToProjects"
    />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import GroupsView from '../../components/tasks/GroupsView.vue'
import ProjectsView from '../../components/tasks/ProjectsView.vue'
import TasksView from '../../components/tasks/TasksView.vue'

const currentView = ref('groups')
const breadcrumbList = ref([{ name: '任务管理', type: 'groups' }])
const selectedGroup = ref(null)
const selectedProject = ref(null)

const onEnterGroup = (group) => {
  selectedGroup.value = group
  currentView.value = 'projects'
  breadcrumbList.value = [
    { name: '任务管理', type: 'groups' },
    { name: group.name, type: 'projects' }
  ]
}

const onBackToGroups = () => {
  currentView.value = 'groups'
  selectedGroup.value = null
  breadcrumbList.value = [{ name: '任务管理', type: 'groups' }]
}

const onEnterProject = (project) => {
  selectedProject.value = project
  currentView.value = 'tasks'
  breadcrumbList.value = [
    { name: '任务管理', type: 'groups' },
    { name: selectedGroup.value?.name || '项目分组', type: 'projects' },
    { name: project.name, type: 'tasks' }
  ]
}

const onBackToProjects = () => {
  currentView.value = 'projects'
  selectedProject.value = null
  breadcrumbList.value = breadcrumbList.value.slice(0, 2)
}

const handleBreadcrumbClick = (index) => {
  if (index === 0) onBackToGroups()
  if (index === 1 && breadcrumbList.value.length > 1) onBackToProjects()
}
</script>

<style scoped>
.executors { height: 100%; display: flex; flex-direction: column; }
.breadcrumb { margin-bottom: 24px; padding: 12px 0; }
.breadcrumb-clickable { cursor: pointer; color: #409EFF; transition: color 0.3s ease; }
.breadcrumb-clickable:hover { color: #66b1ff; }
</style>
