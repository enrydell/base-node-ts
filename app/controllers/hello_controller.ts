import { requests } from '@base/requests';
import { BaseController } from './base_controller';

export class HelloController extends BaseController {
  beforeAction = {
    'checkLogged': ['edit']
  }

  index(req: any, res: any): void {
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