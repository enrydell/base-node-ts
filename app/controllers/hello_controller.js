exports.index = (req, res) => {
    res.json();
}

exports.helloTo = (req, res) => {
    res.json({
        id: req.data.params.id
    });
}