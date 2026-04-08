const app = getApp()

Page({
  data: { styles: [], loading: true },

  onLoad() { this.loadStyles() },
  onPullDownRefresh() { this.loadStyles() },
  onShow() {
    if (!wx.getStorageSync('openid')) {
      wx.reLaunch({ url: '/pages/login/login' })
    }
  },

  async loadStyles() {
    this.setData({ loading: true })
    try {
      const { result } = await wx.cloud.callFunction({ name: 'getStyles' })
      this.setData({ styles: result.styles, loading: false })
    } catch(e) {
      wx.showToast({ title: '加载失败', icon: 'none' })
      this.setData({ loading: false })
    }
    wx.stopPullDownRefresh()
  },

  onStyleTap(e) {
    const { id, name, desc, icon } = e.currentTarget.dataset
    wx.navigateTo({
      url: `/pages/style/style?id=${id}&name=${encodeURIComponent(name)}&desc=${encodeURIComponent(desc)}&icon=${encodeURIComponent(icon)}`
    })
  }
})
