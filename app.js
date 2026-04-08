const app = App({
  onLaunch() {
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上基础库')
    } else {
      wx.cloud.init({ env: 'cloudbase-5ga3daig9d2e8a2c', traceUser: true })
    }
  },
  globalData: {
    openid: '',
    isAdmin: false,
    userInfo: null,
  }
})
