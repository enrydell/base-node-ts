import { Model } from '@base/database';

export const User = Model('User', {
  name: String,
  cpf: {
    type: String,
    // validator: (value) => {
    // }
  },
  birthDate: {
    type: String,
    default: '29/12/1996'
  },
  active: {
    type: Boolean,
    default: true
  }
});