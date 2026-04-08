const app = getApp()
const PHONE = 'YOUR_PHONE_NUMBER'

Page({
  data: {
    cloth: null, loading: true, isFavorited: false, shares: [],
    selectedSize: '', selectedTime: '10:00', showBookSheet: false, showCS: false,
    bookName: '', bookPhone: '', bookNote: '', booking: false,
    calYear: 2025, calMonth: 6, calCells: [], bookedDays: [],
    weekLabels: ['日','一','二','三','四','五','六'],
    timeSlots: ['10:00','13:00','15:00','17:00'],
    canConfirm: false,
  },

  onLoad(options) {
    this.clothId = options.id
    this.loadCloth()
    this.checkFavorite()
    this.loadShares()
  },

  async loadCloth() {
    try {
      const { result } = await wx.cloud.callFunction({
        name: 'getClothes', data: { clothId: this.clothId }
      })
      const cloth = result.cloth
      wx.setNavigationBarTitle({ title: cloth.name })
      const bookedDays = result.bookedDays || []
      this.setData({
        cloth,
        bookedDays,
        selectedSize: cloth.sizes && cloth.sizes.length > 0 ? cloth.sizes[0] : '',
        loading: false
      })
      this.buildCalendar()
    } catch(e) {
      wx.showToast({ title: '加载失败', icon: 'none' })
    }
  },

  buildCalendar() {
    const { calYear, calMonth, bookedDays } = this.data
    const today = new Date()
    const todayDay = today.getDate()
    const isSameMonth = today.getFullYear() === calYear && today.getMonth() + 1 === calMonth
    const firstDay = new Date(calYear, calMonth - 1, 1).getDay()
    const daysInMonth = new Date(calYear, calMonth, 0).getDate()
    const cells = []
    for (let i = 0; i < firstDay; i++) cells.push({ empty: true, day: '' })
    for (let d = 1; d <= daysInMonth; d++) {
      const past = isSameMonth && d < todayDay
      const booked = bookedDays.includes(d)
      cells.push({ day: d, empty: false, past, booked, selected: false })
    }
    this.setData({ calCells: cells })
  },

  onDateTap(e) {
    const day = e.currentTarget.dataset.day
    if (!day) return
    const cells = this.data.calCells.map(c => ({ ...c, selected: c.day === day && !c.booked && !c.past }))
    this.setData({ calCells: cells, selectedDate: day })
    this.checkCanConfirm()
  },

  onTimeTap(e) { this.setData({ selectedTime: e.currentTarget.dataset.time }) },
  onNameInput(e) { this.setData({ bookName: e.detail.value }); this.checkCanConfirm() },
  onPhoneInput(e) { this.setData({ bookPhone: e.detail.value }); this.checkCanConfirm() },
  onNoteInput(e) { this.setData({ bookNote: e.detail.value }) },

  checkCanConfirm() {
    const { selectedDate, bookName, bookPhone } = this.data
    this.setData({ canConfirm: !!(selectedDate && bookName.trim() && bookPhone.length === 4) })
  },

  async checkFavorite() {
    const { result } = await wx.cloud.callFunction({
      name: 'getFavorites', data: { clothId: this.clothId, checkOnly: true }
    })
    this.setData({ isFavorited: result.isFavorited })
  },

  async onToggleFavorite() {
    try {
      const { result } = await wx.cloud.callFunction({
        name: 'toggleFavorite', data: { cloth: this.data.cloth }
      })
      this.setData({ isFavorited: result.isFavorited })
      wx.showToast({ title: result.isFavorited ? '已收藏' : '已取消收藏', icon: 'none' })
    } catch(e) {
      wx.showToast({ title: '操作失败', icon: 'none' })
    }
  },

  async loadShares() {
    const { result } = await wx.cloud.callFunction({
      name: 'getShares', data: { clothId: this.clothId }
    })
    this.setData({ shares: result.shares || [] })
  },

  onLikeTap(e) {
    wx.showToast({ title: '感谢点赞', icon: 'none' })
  },

  onBookTap() { this.setData({ showBookSheet: true }) },
  onCloseBook() { this.setData({ showBookSheet: false }) },
  onCSTop() { this.setData({ showCS: true }) },
  onCloseCS() { this.setData({ showCS: false }) },
  onCallPhone() { wx.makePhoneCall({ phoneNumber: PHONE }) },

  async onConfirmBook() {
    const { cloth, selectedDate, selectedTime, bookName, bookPhone, bookNote, calYear, calMonth } = this.data
    if (!selectedDate || !bookName.trim() || bookPhone.length !== 4) return
    this.setData({ booking: true })
    try {
      const dateStr = `${calYear}-${String(calMonth).padStart(2,'0')}-${String(selectedDate).padStart(2,'0')}`
      await wx.cloud.callFunction({
        name: 'createBooking',
        data: {
          clothId: cloth._id,
          clothName: cloth.name,
          styleId: cloth.styleId,
          styleName: cloth.styleName || '',
          date: dateStr,
          time: selectedTime,
          name: bookName.trim(),
          phone: bookPhone,
          note: bookNote.trim(),
        }
      })
      this.setData({ showBookSheet: false, booking: false })
      wx.navigateTo({ url: `/pages/booking-result/booking-result?name=${encodeURIComponent(cloth.name)}` })
    } catch(e) {
      wx.showToast({ title: '预定失败，请重试', icon: 'none' })
      this.setData({ booking: false })
    }
  }
})
