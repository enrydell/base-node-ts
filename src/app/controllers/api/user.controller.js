const { requests } = require('@base/requests');
const { stringToISOStringDate } = require('@base/helpers');
const { User } = require('../../models/user');
const { Address } = require('../../models/address');
const { Phone } = require('../../models/phone');

exports.UserController = class UserController {

  beforeAction = {
    'setUser': ['profile'],
    'checkLogged': ['new', 'index'],
    'setPermission': ['new', 'index']
  }

  index(req, res) {
    // const users = User.all();
    User.all().then(users => {
      res.json(User.mapUsers(users));
    });
    // console.log.bind(req)('OIOIOI');
    // console.log({});

    // res.json(await User.mapUsers(users));
    // res.json(User.mapUsers(users));

    // res.json();
  };

  async getUser(req, res) {
    const user = await User.where({ id: req.urlParams.id });
    if (user.length > 0) {
      res.json(await user[0].map());
    } else {
      res.status(404).json({ message: 'Usuário não encontrado' });
    }
  }

  async profile(req, res) {
    res.json(await req.currentUser.map());
  }

  async new(req, res) {
    // u.birthDate = new Date(stringToISOStringDate(req.params.birthDate))


    const u = new User(req.params);
    // const u = (await User.where({ id: '5e8ca2358d0aa50a560aa399' }))[0];
    // const address = new Address({
    //   street: 'Av. José Maria da Silva Paranhos',
    //   number: 205
    // });
    // const address = (await Address.where({ id: '5eb87e3cb5d8b92722940d21' }))[0];
    // u.addressId = address.id.toString();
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
      res.json(await u.map());
    } catch(e) {
      let message;
      if (e.message) message = e.message;
      else message = 'Não foi possível salvar o usuário no momento';
      res.status(400).json({ message });
    }
  }

  async update(req, res) {
    const u = await User.where({ id: req.urlParams.id });
    if (u.length > 0) {
      try {
        await u[0].update(req.params);
        res.json(await User.mapUsers(u));
      } catch(e) {
        console.log(e);
        res.status(400).json({ message: 'Não foi possível atualizar o usuário no momento' });
      }
    } else {
      res.status(404).json({ message: 'Usuário não encontrado' });
    }
  }
        
  async delete(req, res) {
    const u = await User.where({ id: req.urlParams.id });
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
    requests.get('http://localhost:3000/api/usuarios');
    requests.get('http://localhost:3000/api/usuarios');
    requests.get('http://localhost:3000/api/usuarios');
    requests.get('http://localhost:3000/api/usuarios');
    requests.get('http://localhost:3000/api/usuarios');
    requests.get('http://localhost:3000/api/usuarios');
    requests.get('http://localhost:3000/api/usuarios');
    requests.get('http://localhost:3000/api/usuarios');
    requests.get('http://localhost:3000/api/usuarios');
    requests.get('http://localhost:3000/api/usuarios');
    requests.get('http://localhost:3000/api/usuarios');
    requests.get('http://localhost:3000/api/usuarios');
    requests.get('http://localhost:3000/api/usuarios');
    requests.get('http://localhost:3000/api/usuarios');
    requests.get('http://localhost:3000/api/usuarios');
    requests.get('http://localhost:3000/api/usuarios');
    return {
      status: 200,
      response: {}
    };

  };

  // async getHello(req, res) {
  //   await Promise.all([
  //     requests.get('http://localhost:3000/api/usuarios'),  
  //     requests.get('http://localhost:3000/api/usuarios'),  
  //     requests.get('http://localhost:3000/api/usuarios'),  
  //     requests.get('http://localhost:3000/api/usuarios'),  
  //     requests.get('http://localhost:3000/api/usuarios'),  
  //     requests.get('http://localhost:3000/api/usuarios'),  
  //     requests.get('http://localhost:3000/api/usuarios'),  
  //     requests.get('http://localhost:3000/api/usuarios'),  
  //     requests.get('http://localhost:3000/api/usuarios'),  
  //     requests.get('http://localhost:3000/api/usuarios'),  
  //     requests.get('http://localhost:3000/api/usuarios'),  
  //     requests.get('http://localhost:3000/api/usuarios'),  
  //     requests.get('http://localhost:3000/api/usuarios'),  
  //     requests.get('http://localhost:3000/api/usuarios'),  
  //     requests.get('http://localhost:3000/api/usuarios'),  
  //     requests.get('http://localhost:3000/api/usuarios'),  
  //   ]).then(_ => res.json());
  // };
};