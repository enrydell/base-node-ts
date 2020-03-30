import { BaseController } from './base_controller';
import { requests } from '@base/requests';
import { User } from '../models/user';

export class UserController extends BaseController {
  beforeAction = {
    'checkLogged': ['edit']
  }

  async index(req: any, res: any): Promise<any> {
    const users = await User.all();
    res.json(users);
  };

  async getUser(req, res) {
    const user = await User.anyOf({ _id: req.data.urlParams.id }, { name: req.data.params.name });
    if (user.length > 0) {
      res.json(user[0]);
    } else {
      res.status(404).json({ message: 'Usuário não encontrado' });
    }
  }

  async new(req, res) {
    const u = new User(req.data.params);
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
        
  getHello(req: any, res: any): void {
    res.status(302).json();
    // requests.get('http://localhost:3000/hello/henrique').then((response: any) => {
    //   return res.json(response);
    // });
  };
};