<template>
  <div class="login-wrap">
    <a-card class="login-card" title="铁路购票系统">
      <a-form :model="form" layout="vertical">
        <a-form-item label="手机号" :validate-status="mobileStatus" :help="mobileHelp">
          <a-input v-model:value="form.mobile" placeholder="请输入手机号" maxlength="11" />
        </a-form-item>
        <a-form-item label="验证码" :validate-status="codeStatus" :help="codeHelp">
          <div class="code-row">
            <a-input v-model:value="form.code" placeholder="请输入验证码" maxlength="6" />
            <a-button class="code-btn" :disabled="sending || countdown>0 || !validMobile" @click="sendCode">
              {{ countdown>0 ? `${countdown}s后重试` : '获取验证码' }}
            </a-button>
          </div>
        </a-form-item>
        <a-button type="primary" block :loading="loading" @click="submit">登录</a-button>
      </a-form>
      <div v-if="userId" class="result">用户ID：{{ userId }}</div>
    </a-card>
    <SliderCaptcha 
      :visible="captchaVisible" 
      @success="onCaptchaSuccess" 
      @close="captchaVisible = false"
    />
  </div>
</template>

<script>
import { message } from 'ant-design-vue'
import { register, sendCode as apiSendCode } from '@/api/member'
import SliderCaptcha from '@/components/SliderCaptcha.vue'

export default {
  name: 'LoginView',
  components: { SliderCaptcha },
  data() {
    return {
      form: { mobile: '13000000000', code: '' },
      loading: false,
      sending: false,
      countdown: 0,
      timer: null,
      userId: null
    }
  },
  computed: {
    validMobile() {
      return /^1[3-9]\d{9}$/.test(this.form.mobile)
    },
    validCode() {
      return /^\d{4,6}$/.test(this.form.code)
    },
    mobileStatus() {
      if (!this.form.mobile) return ''
      return this.validMobile ? 'success' : 'error'
    },
    mobileHelp() {
      if (!this.form.mobile) return ''
      return this.validMobile ? '' : '请输入合法的中国大陆手机号'
    },
    codeStatus() {
      if (!this.form.code) return ''
      return this.validCode ? 'success' : 'error'
    },
    codeHelp() {
      if (!this.form.code) return ''
      return this.validCode ? '' : '验证码为4-6位数字'
    }
  },
  methods: {
    async sendCode() {
      if (!this.validMobile) {
        message.error('请先输入合法手机号')
        return
      }
      this.sending = true
      try {
        const resp = await apiSendCode(this.form.mobile)
        const ok = resp && (resp.success === true || resp.success === 'true')
        if (ok) {
          message.success(resp.message || '验证码已发送')
          if (resp && resp.content) {
            this.form.code = String(resp.content)
          }
          this.countdown = 60
          this.timer = setInterval(() => {
            if (this.countdown > 0) {
              this.countdown -= 1
            } else {
              clearInterval(this.timer)
              this.timer = null
            }
          }, 1000)
        } else {
          message.error((resp && resp.message) || '验证码发送失败')
        }
      } catch (e) {
        message.error('验证码发送失败')
      } finally {
        this.sending = false
      }
    },
    async submit() {
      if (!this.validMobile) {
        message.error('手机号不合法')
        return
      }
      if (!this.validCode) {
        message.error('验证码不合法')
        return
      }
      this.loading = true
      try {
        const data = await register(this.form.mobile, this.form.code)
        const ok = data && (data.success === true || data.success === 'true')
        const info = ok ? (data && data.content) : null
        this.userId = (info && String(info.id)) || (data && String(data.id || (data.data && data.data.id)))
        if (this.userId) {
          const mobile = (info && info.mobile) || this.form.mobile
          const token = info && info.token
          this.$store.dispatch('setUser', { mobile, id: this.userId, token })
          message.success('登录成功')
          this.$router.push('/dashboard')
        } else {
          message.warning('未获取到用户ID')
        }
      } catch (e) {
        message.error('登录失败')
      } finally {
        this.loading = false
      }
    }
  },
  beforeUnmount() {
    if (this.timer) clearInterval(this.timer)
  }
}
</script>

<style scoped>
.login-wrap {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: url('../assets/backgroud.png') no-repeat center center fixed;
  background-size: cover;
}
.login-card {
  width: 360px;
}
.code-row {
  display: flex;
  gap: 8px;
}
.code-btn {
  flex: 0 0 120px;
}
.result {
  margin-top: 12px;
  font-weight: 600;
}
</style>
