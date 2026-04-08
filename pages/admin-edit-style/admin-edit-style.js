Page({
  data: {
    id: null, name: '', desc: '', icon: '◇', saving: false,
    icons: ['◎','□','✿','囍','◆','◌','◇','△','○','◈'],
  },

  onLoad(o) {
    if (o.data) {
      const style = JSON.parse(decodeURIComponent(o.data))
      this.setData({ id: style._id, name: style.name, desc: style.desc || '', icon: style.icon || '◇' })
      wx.setNavigationBarTitle({ title: '编辑风格' })
    } else {
      wx.setNavigationBarTitle({ title: '新增风格' })
    }
  },

  onNameInput(e) { this.setData({ name: e.detail.value }) },
  onDescInput(e) { this.setData({ desc: e.detail.value }) },
  onIconTap(e) { this.setData({ icon: e.currentTarget.dataset.icon }) },

  async onSave() {
    const { id, name, desc, icon } = this.data
    if (!name.trim()) return
    this.setData({ saving: true })
    try {
      await wx.cloud.callFunction({ name: 'saveStyle', data: { id, name: name.trim(), desc: desc.trim(), icon } })
      wx.showToast({ title: '已保存', icon: 'success' })
      setTimeout(() => wx.navigateBack(), 1000)
    } catch(e) {
      wx.showToast({ title: '保存失败', icon: 'none' })
      this.setData({ saving: false })
    }
  }
})
