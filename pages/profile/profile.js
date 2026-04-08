const app = getApp()
const DEFAULT_AVATAR = 'https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0'

Page({
  data: { avatarUrl: DEFAULT_AVATAR, nickName: '' },

  onShow() {
    const avatarUrl = wx.getStorageSync('avatarUrl') || DEFAULT_AVATAR
    const nickName = wx.getStorageSync('nickName') || ''
    this.setData({ avatarUrl, nickName })
  },

  onChooseAvatar(e) {
    const { avatarUrl } = e.detail
    wx.setStorageSync('avatarUrl', avatarUrl)
    this.setData({ avatarUrl })
  },

  onNickInput(e) { this.setData({ nickName: e.detail.value }) },
  onNickBlur() { wx.setStorageSync('nickName', this.data.nickName) },

  onContact() {
    wx.showToast({ title: '请通过微信联系客服', icon: 'none' })
  },

  onLogout() {
    wx.showModal({
      title: '退出登录', content: '确认退出登录？',
      success: (res) => {
        if (res.confirm) {
          wx.clearStorageSync()
          app.globalData.openid = ''
          app.globalData.isAdmin = false
          wx.reLaunch({ url: '/pages/login/login' })
        }
      }
    })
  }
})
