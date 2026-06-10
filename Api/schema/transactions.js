module.exports = {
  createTransaction: {
    $id: 'createTransaction',
    type: 'object',
    properties: {
      date: { type: 'string', format: 'date' },
      description: { type: 'string', isNotEmpty: true },
      amount: { type: 'integer', minimum: 1 },
      type: { type: 'string', enum: ['income', 'expense'] }
    },
    required: ['date', 'description', 'amount', 'type'],
    additionalProperties: false
  },
  updateTransaction: {
    $id: 'updateTransaction',
    type: 'object',
    properties: {
      date: { type: 'string', format: 'date' },
      description: { type: 'string', isNotEmpty: true },
      amount: { type: 'integer', minimum: 1 },
      type: { type: 'string', enum: ['income', 'expense'] }
    },
    additionalProperties: false
  }
};
