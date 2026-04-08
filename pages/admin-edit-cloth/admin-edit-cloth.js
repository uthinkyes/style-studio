Page({
  data: {
    isEdit: false, clothId: null,
    step: 1,
    styles: [], selStyleId: null, selStyleName: '', selStyleIcon: '',
    name: '', price: '', category: '套装', desc: '',
    images: [], sizes: ['S','M','L'], scenes: [],
    newSize: '', saving: false,
    categories: ['套装','上装','下装'],
    uploading: false,
  },

  async onLoad(o) {
    const stylesRes = await wx.cloud.callFunction({ name: 'getStyles' })
    this.setData({ styles: stylesRes.result.styles })

    if (o.id) {
      this.setData({ isEdit: true, step: 2, clothId: o.id })
      wx.setNavigationBarTitle({ title: '编辑服装' })
      const { result } = await wx.cloud.callFunction({ name: 'getClothes', data: { clothId: o.id } })
      const c = result.cloth
      this.setData({
        selStyleId: c.styleId, name: c.name, price: String(c.price),
        category: c.category || '套装', desc: c.desc || '',
        images: c.images || [], sizes: c.sizes || ['S','M','L'], scenes: c.scenes || [],
      })
    }
  },

  onStylePick(e) { this.setData({ selStyleId: e.currentTarget.dataset.id }) },

  onNextStep() {
    const style = this.data.styles.find(s => s._id === this.data.selStyleId)
    if (style) this.setData({ step: 2, selStyleName: style.name, selStyleIcon: style.icon })
  },

  onNewStyle() { wx.navigateTo({ url: '/pages/admin-edit-style/admin-edit-style' }) },

  onNameInput(e) { this.setData({ name: e.detail.value }) },
  onPriceInput(e) { this.setData({ price: e.detail.value }) },
  onDescInput(e) { this.setData({ desc: e.detail.value }) },
  onCatTap(e) { this.setData({ category: e.currentTarget.dataset.cat }) },
  onNewSizeInput(e) { this.setData({ newSize: e.detail.value }) },

  onAddSize() {
    const s = this.data.newSize.trim()
    if (!s || this.data.sizes.includes(s)) return
    this.setData({ sizes: [...this.data.sizes, s], newSize: '' })
  },
  onDelSize(e) {
    this.setData({ sizes: this.data.sizes.filter((_,i) => i !== e.currentTarget.dataset.index) })
  },
  onAddScene() { this.setData({ scenes: [...this.data.scenes, ''] }) },
  onSceneInput(e) {
    const scenes = [...this.data.scenes]
    scenes[e.currentTarget.dataset.index] = e.detail.value
    this.setData({ scenes })
  },
  onDelScene(e) {
    this.setData({ scenes: this.data.scenes.filter((_,i) => i !== e.currentTarget.dataset.index) })
  },

  onSetCover(e) {
    const i = e.currentTarget.dataset.index
    const imgs = [...this.data.images]
    const [item] = imgs.splice(i, 1)
    this.setData({ images: [item, ...imgs] })
  },
  onMoveUp(e) {
    const i = Number(e.currentTarget.dataset.index)
    if (i === 0) return
    const imgs = [...this.data.images];
    [imgs[i-1], imgs[i]] = [imgs[i], imgs[i-1]]
    this.setData({ images: imgs })
  },
  onMoveDown(e) {
    const i = Number(e.currentTarget.dataset.index)
    const imgs = [...this.data.images]
    if (i >= imgs.length - 1) return
    ;[imgs[i+1], imgs[i]] = [imgs[i], imgs[i+1]]
    this.setData({ images: imgs })
  },
  onRemoveImg(e) {
    this.setData({ images: this.data.images.filter((_,i) => i !== e.currentTarget.dataset.index) })
  },

  onAddPhoto() {
    wx.chooseMedia({
      count: 9,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: async (res) => {
        wx.showLoading({ title: '上传中…' })
        try {
          const uploads = await Promise.all(res.tempFiles.map(f =>
            wx.cloud.uploadFile({
              cloudPath: `clothes/${Date.now()}_${Math.random().toString(36).slice(2)}.jpg`,
              filePath: f.tempFilePath,
            })
          ))
          const newImgs = uploads.map(u => u.fileID)
          this.setData({ images: [...this.data.images, ...newImgs] })
          wx.hideLoading()
        } catch(e) {
          wx.hideLoading()
          wx.showToast({ title: '上传失败', icon: 'none' })
        }
      }
    })
  },

  async onSave() {
    const { clothId, isEdit, selStyleId, name, price, category, desc, images, sizes, scenes } = this.data
    this.setData({ saving: true })
    try {
      const style = this.data.styles.find(s => s._id === selStyleId)
      await wx.cloud.callFunction({
        name: 'saveCloth',
        data: {
          id: clothId || null,
          styleId: selStyleId,
          styleName: style ? style.name : '',
          name: name.trim(),
          price: Number(price),
          category, desc: desc.trim(),
          images: images.filter(Boolean),
          sizes: sizes.filter(Boolean),
          scenes: scenes.filter(s => s.trim()),
          stock: true,
        }
      })
      wx.showToast({ title: '已保存', icon: 'success' })
      setTimeout(() => wx.navigateBack(), 1000)
    } catch(e) {
      wx.showToast({ title: '保存失败', icon: 'none' })
      this.setData({ saving: false })
    }
  }
})
