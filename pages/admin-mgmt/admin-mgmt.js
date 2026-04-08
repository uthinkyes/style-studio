Page({
  data: { activeTab: 'styles', styles: [], clothGroups: [], shares: [] },

  onLoad() { this.loadAll() },
  onShow() { this.loadAll() },

  async loadAll() {
    const [stylesRes, clothesRes, sharesRes] = await Promise.all([
      wx.cloud.callFunction({ name: 'getStyles' }),
      wx.cloud.callFunction({ name: 'getClothes', data: { all: true } }),
      wx.cloud.callFunction({ name: 'getShares', data: { all: true } }),
    ])
    const styles = stylesRes.result.styles
    const clothes = clothesRes.result.clothes
    const shares = sharesRes.result.shares

    // Group clothes by style then category
    const cats = ['套装', '上装', '下装']
    const clothGroups = styles.map(s => ({
      styleId: s._id,
      styleName: s.name,
      icon: s.icon,
      cats: cats.map(cat => ({
        cat,
        clothes: clothes.filter(c => c.styleId === s._id && c.category === cat)
      }))
    })).filter(g => g.cats.some(c => c.clothes.length > 0))

    this.setData({ styles, clothGroups, shares })
  },

  onTab(e) { this.setData({ activeTab: e.currentTarget.dataset.tab }) },

  onEditStyle(e) {
    const style = e.currentTarget.dataset.style
    wx.navigateTo({ url: `/pages/admin-edit-style/admin-edit-style?id=${style._id}&data=${encodeURIComponent(JSON.stringify(style))}` })
  },
  onAddStyle() { wx.navigateTo({ url: '/pages/admin-edit-style/admin-edit-style' }) },

  onDelStyle(e) {
    const { id, name } = e.currentTarget.dataset
    wx.showModal({
      title: '删除风格', content: `确认删除「${name}」？此操作不可恢复。`,
      success: async (res) => {
        if (res.confirm) {
          await wx.cloud.callFunction({ name: 'deleteItem', data: { collection: 'styles', id } })
          wx.showToast({ title: '已删除', icon: 'none' })
          this.loadAll()
        }
      }
    })
  },

  onEditCloth(e) {
    wx.navigateTo({ url: `/pages/admin-edit-cloth/admin-edit-cloth?id=${e.currentTarget.dataset.id}` })
  },
  onAddCloth() { wx.navigateTo({ url: '/pages/admin-edit-cloth/admin-edit-cloth' }) },

  async onToggleStock(e) {
    const { id, stock } = e.currentTarget.dataset
    await wx.cloud.callFunction({ name: 'saveCloth', data: { id, stock: !stock } })
    wx.showToast({ title: stock ? '已下架' : '已上架', icon: 'none' })
    this.loadAll()
  },

  onDelCloth(e) {
    const { id, name } = e.currentTarget.dataset
    wx.showModal({
      title: '删除服装', content: `确认删除「${name}」？`,
      success: async (res) => {
        if (res.confirm) {
          await wx.cloud.callFunction({ name: 'deleteItem', data: { collection: 'clothes', id } })
          wx.showToast({ title: '已删除', icon: 'none' })
          this.loadAll()
        }
      }
    })
  },

  onDelShare(e) {
    const { id, name } = e.currentTarget.dataset
    wx.showModal({
      title: '删除分享', content: `确认删除「${name}」？`,
      success: async (res) => {
        if (res.confirm) {
          await wx.cloud.callFunction({ name: 'deleteItem', data: { collection: 'shares', id } })
          wx.showToast({ title: '已删除', icon: 'none' })
          this.loadAll()
        }
      }
    })
  }
})
