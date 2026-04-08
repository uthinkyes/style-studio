const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

exports.main = async (event, context) => {
  const db = cloud.database()
  const { collection, id } = event
  await db.collection(collection).doc(id).remove()
  return { success: true }
}
