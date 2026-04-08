const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

exports.main = async (event, context) => {
  const db = cloud.database()
  await db.collection('bookings').doc(event.id).update({
    data: { status: event.status }
  })
  return { success: true }
}
