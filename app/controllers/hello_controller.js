// const modules = require('../../modules');

exports.index = (req, res) => {
    res.json(req.data.params);
};

exports.helloTo = (req, res) => {
    res.json(req.data.params);
};

exports.edit = (req, res) => {
    res.json(req.data.params);
};

exports.getHello = async (req, res) => {
    res.status(302)
    const requests = modules.requests();
    await requests.get('http://localhost:3000/hello/henrique').then(response => {
        res.json(response);
    });
};