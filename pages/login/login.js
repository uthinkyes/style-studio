const app = getApp()

Page({
  data: { loading: false },

  onLoad() {
    const openid = wx.getStorageSync('openid')
    if (openid) {
      app.globalData.openid = openid
      app.globalData.isAdmin = wx.getStorageSync('isAdmin') || false
      this.redirect(app.globalData.isAdmin)
    }
  },

  async onLogin() {
    this.setData({ loading: true })
    try {
      const { result } = await wx.cloud.callFunction({ name: 'login' })
      const { openid, isAdmin } = result

      wx.setStorageSync('openid', openid)
      wx.setStorageSync('isAdmin', isAdmin)
      app.globalData.openid = openid
      app.globalData.isAdmin = isAdmin

      this.redirect(isAdmin)
    } catch(e) {
      console.error(e)
      wx.showToast({ title: '登录失败，请重试', icon: 'none' })
      this.setData({ loading: false })
    }
  },

  redirect(isAdmin) {
    if (isAdmin) {
      wx.reLaunch({ url: '/pages/admin-schedule/admin-schedule' })
    } else {
      wx.reLaunch({ url: '/pages/home/home' })
    }
  }
})
