const app = getApp()
const ADMIN_PHONE = 'CLIENT_PHONE'

function formatDate(d) {
  const date = new Date(d.getTime())
  const days = ['周日','周一','周二','周三','周四','周五','周六']
  return {
    dateStr: `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`,
    weekDay: days[date.getDay()],
    shortDate: `${date.getMonth()+1}月${date.getDate()}日`,
    dateKey: `${date.getFullYear()}${String(date.getMonth()+1).padStart(2,'0')}${String(date.getDate()).padStart(2,'0')}`
  }
}

Page({
  data: {
    dateGroups: [], pendingCount: 0,
    showDetail: false, selBk: null,
    scrollTarget: '',
  },

  onLoad() {
    if (!wx.getStorageSync('isAdmin')) {
      wx.reLaunch({ url: '/pages/login/login' })
      return
    }
    this.loadBookings()
  },
  onShow() { this.loadBookings() },

  async loadBookings() {
    try {
      const { result } = await wx.cloud.callFunction({ name: 'getBookings', data: { all: true } })
      const bookings = result.bookings.filter(b => b.status !== 'cancelled')

      // Build 14-day groups
      const groups = []
      const base = new Date()
      for (let i = 0; i < 14; i++) {
        const d = new Date(base); d.setDate(base.getDate() + i)
        const { dateStr, weekDay, shortDate, dateKey } = formatDate(d)
        const dayBks = bookings.filter(b => b.date === dateStr).sort((a,b) => a.time.localeCompare(b.time))
        const hasPending = dayBks.some(b => b.status === 'pending')
        const pendingCount = dayBks.filter(b => b.status === 'pending').length
        groups.push({ date: dateStr, dateKey, weekDay, shortDate, bookings: dayBks, hasPending, pendingCount })
      }

      const pendingCount = bookings.filter(b => b.status === 'pending').length
      this.setData({ dateGroups: groups, pendingCount })
    } catch(e) {
      wx.showToast({ title: '加载失败', icon: 'none' })
    }
  },

  scrollToPending() {
    const { dateGroups } = this.data
    for (const g of dateGroups) {
      if (g.hasPending) {
        this.setData({ scrollTarget: `date-${g.dateKey}` })
        return
      }
    }
  },

  onBkTap(e) {
    this.setData({ selBk: e.currentTarget.dataset.bk, showDetail: true })
  },
  onCloseDetail() { this.setData({ showDetail: false }) },

  async onConfirm() {
    const id = this.data.selBk._id
    await wx.cloud.callFunction({ name: 'updateBookingStatus', data: { id, status: 'confirmed' } })
    wx.showToast({ title: '已确认', icon: 'success' })
    this.setData({ showDetail: false })
    this.loadBookings()
  },

  async onCancel() {
    const id = this.data.selBk._id
    wx.showModal({
      title: '取消预定', content: '确认取消该预定？',
      success: async (res) => {
        if (res.confirm) {
          await wx.cloud.callFunction({ name: 'updateBookingStatus', data: { id, status: 'cancelled' } })
          wx.showToast({ title: '已取消', icon: 'none' })
          this.setData({ showDetail: false })
          this.loadBookings()
        }
      }
    })
  },

  onCallClient() {
    wx.makePhoneCall({ phoneNumber: ADMIN_PHONE })
  }
})
