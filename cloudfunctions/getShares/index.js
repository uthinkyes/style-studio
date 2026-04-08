const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

exports.main = async (event, context) => {
  const db = cloud.database()
  const { clothId, all } = event

  let query
  if (all) {
    query = db.collection('shares').orderBy('createdAt','desc')
  } else {
    query = db.collection('shares').where({ clothId }).orderBy('createdAt','desc')
  }

  const res = await query.get()
  return { shares: res.data }
}
