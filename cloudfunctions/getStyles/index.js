const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

exports.main = async (event, context) => {
  const db = cloud.database()
  const stylesRes = await db.collection('styles').orderBy('order','asc').get()
  const styles = stylesRes.data

  // Attach cloth counts
  const clothesRes = await db.collection('clothes').field({ styleId: true }).get()
  const countMap = {}
  clothesRes.data.forEach(c => {
    countMap[c.styleId] = (countMap[c.styleId] || 0) + 1
  })
  styles.forEach(s => { s.clothCount = countMap[s._id] || 0 })

  return { styles }
}
