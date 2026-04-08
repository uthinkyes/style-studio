const mockDoc = (data = {}) => ({
  get: async () => ({ data }),
  update: async () => ({ stats: { updated: 1 } }),
  remove: async () => ({ stats: { removed: 1 } }),
})

const mockCollection = () => ({
  where: () => mockCollection(),
  orderBy: () => mockCollection(),
  field: () => mockCollection(),
  doc: (id) => mockDoc({ _id: id }),
  get: async () => ({ data: [] }),
  add: async (params) => ({ _id: 'mock_id' }),
  count: async () => ({ total: 0 }),
})

const mockDb = () => ({
  collection: () => mockCollection(),
  command: { neq: (val) => ({ $neq: val }) },
})

module.exports = {
  init: () => {},
  DYNAMIC_CURRENT_ENV: 'test-env',
  database: mockDb,
  getWXContext: () => ({ OPENID: 'test-openid', APPID: 'test-appid' }),
}
