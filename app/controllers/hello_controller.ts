import { requests } from '../../modules';

export class HelloController {
    index(req: any, res: any): void {
        res.json(req.data.params);
    };
        
    helloTo(req: any, res: any): void {
        res.json(req.data.params);
    };
        
    edit(req: any, res: any): void {
        res.json(req.data.params);
    };
        
    getHello(req: any, res: any): void {
        res.status(302)
        requests.get('http://localhost:3000/hello/henrique').then((response: any) => {
            res.json(response);
        });
    };
};