// const modules = require('../../modules');
import * as modules from '../../modules';

export class HelloController {
    // constructor() {};
    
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
        const requests = modules.requests;
        requests.get('http://localhost:3000/hello/henrique').then((response: any) => {
            res.json(response);
        });
    };
};

// export const index = (req: any, res: any): void => {
//     res.json(req.data.params);
// };
    
// export const helloTo = (req: any, res: any): void => {
//     res.json(req.data.params);
// };
    
// export const edit = (req: any, res: any): void => {
//     res.json(req.data.params);
// };
    
// export const getHello = (req: any, res: any): void => {
//     res.status(302)
//     const requests = modules.requests;
//     requests.get('http://localhost:3000/hello/henrique').then((response: any) => {
//         res.json(response);
//     });
// };