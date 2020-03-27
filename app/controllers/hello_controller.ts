import { BaseController } from './base_controller';
import { requests } from '@base/requests';
import { User } from '../models/user';

export class HelloController extends BaseController {
  beforeAction = {
    'checkLogged': ['edit']
  }

  async index(req: any, res: any): Promise<any> {
    // let u = new User({
    //   name: 'Henrique',
    //   birthDate: '30/04/1997'
    // });
    // console.log(u);

    // let result = await User.create({
    //   name: 'Henrique',
    //   birthDate: '30/04/1997'
    // });
    // let result = await User.create(u);
    // console.log(result);
    
    // let users = await User.where({ name: 'Henrique' });
    // console.log(users);

    // let user = await User.update(users[0], {
    //   birthDate: '29/12/1997'
    // });
    // console.log(user);

    // users.forEach(user => {
    //   User.delete(user);
    // });
    // User.deleteAll(users);

    return res.json(req.data.params);
  };
        
  helloTo(req: any, res: any): void {
    return res.json(req.data.params);
  };
        
  edit(req: any, res: any): void {
    return res.json(req.data.params);
  };
        
  getHello(req: any, res: any): void {
    res.status(302)
    requests.get('http://localhost:3000/hello/henrique').then((response: any) => {
      return res.json(response);
    });
  };
};