const supertest = require('supertest');
const app = require('../app');
const db = require('../db/connect-test');
const User = require('../models/user');
const Transaction = require('../models/transaction');
const { genereteAuthToken } = require('../helpers/auth');

jest.mock('../helpers/secrets.js');

const agent = supertest.agent(app);

beforeAll(() => db.connect());
afterEach(() => db.clear());
afterAll(() => db.close());

describe('Transactions', () => {
  let token;
  let user;

  beforeEach(async () => {
    user = await new User({
      email: 'test@meblabs.com',
      password: 'testtest',
      active: true,
      roles: ['user']
    }).save();
    token = genereteAuthToken(user).token;
  });

  test('POST creates a transaction', () =>
    agent
      .post('/transactions')
      .set('Cookie', `accessToken=${token}`)
      .send({ date: '2026-01-01', description: 'Salary', amount: 100000, type: 'income' })
      .expect(200));

  test('GET returns only user transactions', async () => {
    await new Transaction({
      date: '2026-01-01',
      description: 'Salary',
      amount: 100000,
      type: 'income',
      user: user.id
    }).save();
    const res = await agent.get('/transactions').set('Cookie', `accessToken=${token}`).expect(200);
    expect(res.body).toHaveLength(1);
  });
});
