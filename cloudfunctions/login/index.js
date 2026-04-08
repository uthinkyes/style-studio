const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

exports.main = async (event, context) => {
  const { OPENID } = cloud.getWXContext()
  const db = cloud.database()
  try {
    const res = await db.collection('admins').where({ openid: OPENID }).get()
    const isAdmin = res.data.length > 0
    return { openid: OPENID, isAdmin }
  } catch(e) {
    return { openid: OPENID, isAdmin: false, error: e.message }
  }
}
