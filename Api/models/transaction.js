const mongoose = require('mongoose');
const softDelete = require('../helpers/softDelete');
const dbFields = require('../helpers/dbFields');

const { Schema } = mongoose;

const schema = new Schema(
  {
    date: { type: String, required: true },
    description: { type: String, required: true, trim: true },
    amount: { type: Number, required: true },
    type: { type: String, required: true, enum: ['income', 'expense'] },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true }
  },
  {
    timestamps: true
  }
);

schema.plugin(softDelete);
schema.plugin(dbFields, {
  fields: {
    public: ['_id', 'date', 'description', 'amount', 'type', 'createdAt'],
    listing: ['_id', 'date', 'description', 'amount', 'type', 'createdAt']
  }
});

module.exports = mongoose.models.Transaction || mongoose.model('Transaction', schema);
