import { Model } from '@base/database';

export const User = Model('User', {
  name: String,
  cpf: {
    type: String,
    required: true
  },
  birthDate: {
    type: Date,
    default: '29/12/1996'
  },
  year: {
    type: Number,
    minimum: 2017,
    maximum: 2030,
    required: true
  },
  income: Number,
  active: {
    type: Boolean,
    default: true
  },
  
  validations: {
    cpf: (value) => {
      if (value.length == 14) return true;
      else return false;
    }
  }
});
