const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

exports.main = async (event, context) => {
  const { OPENID } = cloud.getWXContext()
  const db = cloud.database()
  const { all } = event

  let query
  if (all) {
    // Admin: get all bookings
    query = db.collection('bookings').orderBy('date','asc').orderBy('time','asc')
  } else {
    // Customer: own bookings only
    query = db.collection('bookings').where({ openid: OPENID }).orderBy('date','desc')
  }

  const res = await query.get()
  return { bookings: res.data }
}
