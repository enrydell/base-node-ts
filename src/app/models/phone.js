const { Model } = require('@base/database');

exports.Phone = Model('Phone', {
  phone: String,

  belongsTo: [
    'User'
  ]
});