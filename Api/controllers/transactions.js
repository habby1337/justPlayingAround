const Transaction = require('../models/transaction');
const { SendData, ServerError, NotFound } = require('../helpers/response');
const getter = require('../helpers/getter');

const format = doc => {
  const item = doc.response('listing');
  return { ...item, id: String(item._id) };
};

// GET /transactions
module.exports.get = async (req, res, next) => {
  try {
    const { user } = res.locals;
    const data = await getter(Transaction, { user: user.id }, req, res);
    return next(SendData(data.map(format)));
  } catch (err) {
    return next(ServerError(err));
  }
};

// POST /transactions
module.exports.create = async (req, { locals: { user } }, next) => {
  try {
    const data = new Transaction({ ...req.body, user: user.id });
    await data.save();
    return next(SendData(format(data)));
  } catch (err) {
    return next(ServerError(err));
  }
};

// PATCH /transactions/:id
module.exports.update = async ({ params: { id }, body }, { locals: { user } }, next) => {
  try {
    const target = await Transaction.findOne({ _id: id, user: user.id });
    if (!target) return next(NotFound());

    Object.assign(target, body);
    await target.save();
    return next(SendData(format(target)));
  } catch (err) {
    return next(ServerError(err));
  }
};

// DELETE /transactions/:id
module.exports.delete = async ({ params: { id } }, { locals: { user } }, next) => {
  try {
    const target = await Transaction.findOne({ _id: id, user: user.id });
    if (!target) return next(NotFound());

    await target.softDelete();
    return next(SendData({ message: 'Transaction deleted' }));
  } catch (err) {
    return next(ServerError(err));
  }
};
