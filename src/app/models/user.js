const { Model } = require('@base/database');
const { hash } = require('@base/helpers');
const { Address } = require('./address');

const User = Model('User', {
  name: String,
  cpf: {
    type: String,
    required: true,
    // unique: true
  },
  birthDate: {
    type: Date,
    default: '29/12/1996'
  },
  // year: {
  //   type: Number,
  //   minimum: 2017,
  //   maximum: 2030,
  //   required: true
  // },
  income: Number,
  active: {
    type: Boolean,
    default: true
  },
  password: String,
  email: String,

  relationships: [
    {
      model: 'Address',
      embeddable: false,
      oneToOne: true,
      dependentDestroy: true,
      // required: true
    },
    {
      model: 'Phone',
      embeddable: false,
      oneToMany: true
    }
  ]
},
{
  cpf: function() {
    return new Promise((resolve, reject) => {
      if (this.cpf.length == 14) return resolve();
      else return reject();
    })
  },
  hashPassword: function() {
    return new Promise(async (resolve, reject) => {
      this.password = await hash(this.password).catch(err => reject(err));
      resolve();
    });
  }
});

User.prototype.map = async function() {
  return {
    id: this.id,
    name: this.name,
    cpf: this.cpf,
    birthDate: this.birthDate,
    income: this.income,
    active: this.active,
    email: this.email,
    password: this.password,
    address: this.addressId ? await Address.findById(this.addressId) : {},
    phones: []
  }
}

User.mapUsers = async function(array) { 
  return Promise.all(array.map(item => item.map()));
}

exports.User = User;