Page({
  data: { favorites: [], loading: true },
  onShow() { this.loadFavorites() },
  onPullDownRefresh() { this.loadFavorites() },
  async loadFavorites() {
    this.setData({ loading: true })
    try {
      const { result } = await wx.cloud.callFunction({ name: 'getFavorites' })
      this.setData({ favorites: result.favorites, loading: false })
    } catch(e) {
      wx.showToast({ title: '加载失败', icon: 'none' })
      this.setData({ loading: false })
    }
    wx.stopPullDownRefresh()
  },
  onClothTap(e) {
    wx.navigateTo({ url: `/pages/cloth/cloth?id=${e.currentTarget.dataset.id}` })
  },
  async onRemove(e) {
    const id = e.currentTarget.dataset.id
    await wx.cloud.callFunction({ name: 'toggleFavorite', data: { favoriteId: id, remove: true } })
    this.loadFavorites()
  }
})
