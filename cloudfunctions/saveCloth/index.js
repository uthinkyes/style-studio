const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

exports.main = async (event, context) => {
  const db = cloud.database()
  const { id, stock, ...rest } = event

  if (id) {
    const updateData = stock !== undefined ? { stock } : rest
    await db.collection('clothes').doc(id).update({ data: updateData })
  } else {
    await db.collection('clothes').add({ data: { ...rest, stock: true } })
  }
  return { success: true }
}
