const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

exports.main = async (event, context) => {
  const { OPENID } = cloud.getWXContext()
  const db = cloud.database()
  const { clothId, checkOnly } = event

  if (checkOnly && clothId) {
    const res = await db.collection('favorites')
      .where({ openid: OPENID, clothId }).get()
    return { isFavorited: res.data.length > 0 }
  }

  const res = await db.collection('favorites').where({ openid: OPENID }).get()
  return { favorites: res.data }
}
