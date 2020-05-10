const { Model } = require('@base/database');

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
  ],
});

User.validations = {
  cpf: (value) => {
    if (value.length == 14) return true;
    else return false;
  }
}

exports.User = User;