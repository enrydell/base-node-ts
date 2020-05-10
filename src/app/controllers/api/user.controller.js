const { requests } = require('@base/requests');
const { stringToISOStringDate } = require('@base/helpers');
const { User } = require('../../models/user');
const { Address } = require('../../models/address');
const { Phone } = require('../../models/phone');

exports.UserController = class UserController {
  // constructor() {
  //   this.beforeAction = {
  //     'checkLogged': ['new'],
  //     'setPermission': ['new']
  //   }
  // }

  beforeAction = {
    'checkLogged': ['new'],
    'setPermission': ['new']
  }

  async index(req, res) {
    const users = await User.all();
    res.json(users);
  };

  async getUser(req, res) {
    const user = await User.where({ id: req.data.urlParams.id });
    if (user.length > 0) {
      res.json(user[0]);
    } else {
      res.status(404).json({ message: 'Usuário não encontrado' });
    }
  }

  async new(req, res) {
    // u.birthDate = new Date(stringToISOStringDate(req.data.params.birthDate))


    const u = new User(req.data.params);
    // const u = (await User.where({ id: '5e8ca2358d0aa50a560aa399' }))[0];
    // const address = new Address({
    //   street: 'Av. José Maria da Silva Paranhos',
    //   number: 205
    // });
    const address = (await Address.where({ id: '5eb3528d77c57543f061d412' }))[0];
    u.addressId = address.id.toString();
    // address.userId = u.id;
    // console.log(u)

    // const phone = new Phone({
    //   phone: '(11) 9 9935-7345'
    // });
    // address.phoneId = phone.id
    // console.log(phone);
    try {
      // await address.save();
      await u.save();
      // await address.update({ userId: u.id });
      // await phone.save();
      res.json(u);
    } catch(e) {
      console.log(e);
      res.status(400).json({ message: 'Não foi possível salvar o usuário no momento' });
    }
  }

  async update(req, res) {
    const u = await User.where({ id: req.data.urlParams.id });
    if (u.length > 0) {
      try {
        await u[0].update(req.data.params);
        res.json(u);
      } catch(e) {
        console.log(e);
        res.status(400).json({ message: 'Não foi possível atualizar o usuário no momento' });
      }
    } else {
      res.status(404).json({ message: 'Usuário não encontrado' });
    }
  }
        
  async delete(req, res) {
    const u = await User.where({ id: req.data.urlParams.id });
    if (u.length > 0) {
      try {
        await u[0].delete();
        res.json(u);
      } catch(e) {
        console.log(e);
        res.status(400).json({ message: 'Não foi possível deletar esse usuário no momento' });
      }
    } else {
      res.status(404).json({ message: 'Usuário não encontrado' });
    }
  }

  async deleteAll(req, res) {
    await User.deleteAll(await User.all());
    res.json();
  }
        
  getHello(req, res) {
    res.status(302).json();
    // requests.get('http://localhost:3000/hello/henrique').then((response: any) => {
    //   return res.json(response);
    // });
  };
};