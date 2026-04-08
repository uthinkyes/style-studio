const app = getApp()

Page({
  data: {
    name: '', desc: '', icon: '',
    categories: [], loading: true, empty: false
  },

  onLoad(options) {
    const name = decodeURIComponent(options.name || '')
    const desc = decodeURIComponent(options.desc || '')
    const icon = decodeURIComponent(options.icon || '')
    wx.setNavigationBarTitle({ title: name })
    this.setData({ name, desc, icon, styleId: options.id })
    this.loadClothes(options.id)
  },

  onPullDownRefresh() { this.loadClothes(this.data.styleId) },

  async loadClothes(styleId) {
    this.setData({ loading: true })
    try {
      const { result } = await wx.cloud.callFunction({
        name: 'getClothes', data: { styleId }
      })
      const cats = ['套装', '上装', '下装']
      const categories = cats.map(cat => ({
        cat,
        clothes: result.clothes.filter(c => c.category === cat)
      }))
      const empty = result.clothes.length === 0
      this.setData({ categories, empty, loading: false })
    } catch(e) {
      wx.showToast({ title: '加载失败', icon: 'none' })
      this.setData({ loading: false })
    }
    wx.stopPullDownRefresh()
  },

  onClothTap(e) {
    wx.navigateTo({ url: `/pages/cloth/cloth?id=${e.currentTarget.dataset.id}` })
  }
})
