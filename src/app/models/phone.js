const { Model } = require('@base/database');

exports.Phone = Model('Phone', {
  phone: String,

  belongsTo: [
    'User'
  ],

  relationships: [
    {
      model: 'Address',
      embeddable: false,
      oneToOne: true,
    },
  ]
});