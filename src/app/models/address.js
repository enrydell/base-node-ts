const { Model, Schema } = require('@base/database');

const AddressSchema = Schema({
  street: String,
  number: Number,

  // belongsTo: [
  //   'User',
  //   'Phone'
  // ]
});

exports.Address = Model('Address', AddressSchema);