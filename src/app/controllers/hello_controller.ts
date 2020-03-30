import { BaseController } from './base_controller';
import { requests } from '@base/requests';
import { User } from '../models/user';

export class HelloController extends BaseController {
  beforeAction = {
    'checkLogged': ['edit']
  }

  async index(req: any, res: any): Promise<any> {
    // let users = await User.where({ name: 'Henrique' });
    // let u = new User({
    //   name: 'Henrique',
    //   birthDate: '30/04/1997',
    //   cpf: '353.654.299-99'
    // });
    // User.create({
    //   name: 'Henrique',
    //   birthDate: '30/04/1997',
    //   // cpf: '353.654.298-00'
    // }).then(null, err => {
    //   console.log(err)
    // })
    // await u.save().catch(err => {
    //   console.log(err)
    // })
    // const users = await User.where();
    // let u = new User({
    //   name: 'Henrique',
    //   birthDate: '30/04/1997'
    // });
    // await u.update().catch(err => {
    //   console.log(err)
    // })
    // users[0].cpf = '000000000'
    // await users[0].update();
    // console.log(users[0]);

    // let result = await User.create({
    //   name: 'Leticia',
    //   birthDate: '14/11/1997'
    // });
    // let result = await User.create(u);
    // console.log(result);
    
    let users = await User.where({ name: 'Henrique' });
    // users = await User.anyOf({ name: 'Henrique' }, { name: 'Leticia' });

    // try {
    //   await users[1].update({
    //     birthDate: '29/12/1997',
    //     cpf: '353.654.298-00'
    //   });
    // } catch(e) {
    //   console.log(e)
    // }
    // console.log(user);

    // users.forEach(user => {
    //   User.delete(user);
    // });
    // users = await User.deleteAll(users);

    return res.json(users);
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