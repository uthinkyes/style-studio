Page({
  data: { clothName: '' },
  onLoad(o) { this.setData({ clothName: decodeURIComponent(o.name || '') }) },
  onViewBookings() { wx.switchTab({ url: '/pages/profile/profile' }) },
  onGoHome() { wx.switchTab({ url: '/pages/home/home' }) }
})
