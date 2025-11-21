<template>
  <div class="home">
    <img alt="Vue logo" src="../assets/logo.png">
    <HelloWorld msg="Welcome to Your Vue.js App"/>
    <a-button type="primary" @click="onClick">测试按钮</a-button>
  </div>
</template>

<script>
// @ is an alias to /src
import HelloWorld from '@/components/HelloWorld.vue'
import { message } from 'ant-design-vue'

export default {
  name: 'HomeView',
  components: {
    HelloWorld
  },
  methods: {
    onClick() {
      message.success('已点击测试按钮')
    }
  }
}
</script>
