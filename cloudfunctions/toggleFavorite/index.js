const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

exports.main = async (event, context) => {
  const { OPENID } = cloud.getWXContext()
  const db = cloud.database()
  const { cloth, favoriteId, remove } = event

  if (remove && favoriteId) {
    await db.collection('favorites').doc(favoriteId).remove()
    return { isFavorited: false }
  }

  const clothId = cloth._id
  const existing = await db.collection('favorites')
    .where({ openid: OPENID, clothId }).get()

  if (existing.data.length > 0) {
    await db.collection('favorites').doc(existing.data[0]._id).remove()
    return { isFavorited: false }
  } else {
    await db.collection('favorites').add({
      data: {
        openid: OPENID,
        clothId,
        clothName: cloth.name,
        price: cloth.price,
        coverImage: cloth.images && cloth.images[0] ? cloth.images[0] : '',
        addedAt: new Date().toISOString().slice(0,10),
      }
    })
    return { isFavorited: true }
  }
}
