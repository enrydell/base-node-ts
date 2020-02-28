const logs = require('./logs');

const helloController = require('../controllers/hello_controller');

const router = {
    // hello: (req,res) => {
    //     logs.processingByControler('HelloController.index()');
    //     helloController.index(req,res);
    // },
    // notFound: async (req,res) => {
    //     logs.controllerNotFound();
    //     res.status(404).json();
    // }
    hello: async (data, response) => {
        logs.processingByControler('HelloController.index()');
        await helloController.index();
        response();
    },
    notFound: async (data, response) => {
        logs.controllerNotFound();
        response(404);
    }
}

module.exports = router