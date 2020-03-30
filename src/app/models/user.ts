import { Model } from '@base/database';

export const User = Model('User', {
  name: String,
  cpf: {
    type: String,
  },
  birthDate: {
    type: String,
    default: '29/12/1996'
  },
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
