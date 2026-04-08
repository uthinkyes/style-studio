Page({
  data: { bookings: [], loading: true },
  onLoad() { this.loadBookings() },
  onPullDownRefresh() { this.loadBookings() },
  async loadBookings() {
    this.setData({ loading: true })
    try {
      const { result } = await wx.cloud.callFunction({ name: 'getBookings' })
      this.setData({ bookings: result.bookings, loading: false })
    } catch(e) {
      wx.showToast({ title: '加载失败', icon: 'none' })
      this.setData({ loading: false })
    }
    wx.stopPullDownRefresh()
  },
  onContact() { wx.showToast({ title: '请通过客服联系我们', icon: 'none' }) }
})
