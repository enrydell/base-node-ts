const { requests } = require('@base/requests');
const { User } = require('../models/user');
const { stringToISOStringDate } = require('@base/helpers');

exports.UserController = class UserController {
  beforeAction = {
    'checkLogged': ['index'],
    'setPermission': ['index']
  }

  async index(req, res) {
    console.log(req.user);
    const users = await User.all();
    res.json(users);
  };

  async getUser(req, res) {
    // const user = await User.anyOf({ _id: req.data.urlParams.id }, { name: req.data.params.name });
    const user = await User.where({ _id: req.data.urlParams.id });
    if (user.length > 0) {
      res.json(user[0]);
    } else {
      res.status(404).json({ message: 'Usuário não encontrado' });
    }
  }

  async new(req, res) {
    const u = new User(req.data.params);
    // u.birthDate = new Date(stringToISOStringDate(req.data.params.birthDate))
    try {
      await u.save();
      res.json(u);
    } catch(e) {
      console.log(e);
      res.status(400).json({ message: 'Não foi possível salvar o usuário no momento' });
    }
  }

  async update(req, res) {
    const u = await User.where({ _id: req.data.urlParams.id });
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
    const u = await User.where({ _id: req.data.urlParams.id });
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