const { Model, Schema } = require('@base/database');

const PhoneSchema = Schema({
  phone: String,

  // belongsTo: [
  //   'User'
  // ],

  // relationships: [
  //   {
  //     model: 'Address',
  //     embeddable: false,
  //     oneToOne: true,
  //   },
  // ]
});

exports.Phone = Model('Phone', PhoneSchema);