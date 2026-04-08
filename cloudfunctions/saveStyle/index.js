const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

exports.main = async (event, context) => {
  const db = cloud.database()
  const { id, name, desc, icon } = event

  if (id) {
    await db.collection('styles').doc(id).update({ data: { name, desc, icon } })
  } else {
    const countRes = await db.collection('styles').count()
    await db.collection('styles').add({ data: { name, desc, icon, order: countRes.total } })
  }
  return { success: true }
}
