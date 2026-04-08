const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

exports.main = async (event, context) => {
  const db = cloud.database()
  const { styleId, clothId, all } = event

  if (clothId) {
    // Single cloth + its booked days
    const clothRes = await db.collection('clothes').doc(clothId).get()
    const cloth = clothRes.data
    const bookingsRes = await db.collection('bookings')
      .where({ clothId, status: db.command.neq('cancelled') })
      .field({ date: true }).get()
    const bookedDays = bookingsRes.data.map(b => parseInt(b.date.split('-')[2]))
    return { cloth, bookedDays }
  }

  if (all) {
    const res = await db.collection('clothes').get()
    return { clothes: res.data }
  }

  // By styleId
  const res = await db.collection('clothes').where({ styleId }).get()
  return { clothes: res.data }
}
