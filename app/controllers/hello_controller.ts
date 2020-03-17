// const modules = require('../../modules');
import * as modules from '../../modules';

export default class HelloController {
    index = (req: any, res: any): void => {
        res.json(req.data.params);
    };
    
    helloTo = (req: any, res: any): void => {
        res.json(req.data.params);
    };
    
    edit = (req: any, res: any): void => {
        res.json(req.data.params);
    };
    
    getHello = (req: any, res: any): void => {
        res.status(302)
        const requests = modules.requests;
        requests.get('http://localhost:3000/hello/henrique').then((response: any) => {
            res.json(response);
        });
    };
}
// exports.index = (req, res) => {
//     res.json(req.data.params);
// };

// exports.helloTo = (req, res) => {
//     res.json(req.data.params);
// };

// exports.edit = (req, res) => {
//     res.json(req.data.params);
// };

// exports.getHello = async (req, res) => {
//     res.status(302)
//     const requests = modules.requests();
//     await requests.get('http://localhost:3000/hello/henrique').then(response => {
//         res.json(response);
//     });
// };