const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

exports.main = async (event, context) => {
  const { OPENID } = cloud.getWXContext()
  const db = cloud.database()

  // Check for conflict
  const existing = await db.collection('bookings')
    .where({ clothId: event.clothId, date: event.date, status: db.command.neq('cancelled') })
    .get()
  if (existing.data.length > 0) {
    return { success: false, error: '该日期已被预定' }
  }

  const clothRes = await db.collection('clothes').doc(event.clothId).get()
  const cloth = clothRes.data

  await db.collection('bookings').add({
    data: {
      openid: OPENID,
      clothId: event.clothId,
      clothName: event.clothName,
      styleId: event.styleId || '',
      styleName: event.styleName || '',
      date: event.date,
      time: event.time,
      name: event.name,
      phone: event.phone,
      note: event.note || '',
      price: cloth.price || 0,
      status: 'pending',
      createdAt: new Date().toISOString().slice(0,10),
    }
  })
  return { success: true }
}
