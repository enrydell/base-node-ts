const { Model } = require('@base/database');

exports.Address = Model('Address', {
  street: String,
  number: Number,

  belongsTo: [
    'User',
    'Phone'
  ]
});