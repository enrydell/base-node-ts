exports.checkLogged = function(req, res) {
  return new Promise((resolve, reject) => {
    req.user = {};
    req.user.type = 'Common';
    // if (req.user.type != 'Admin') {
      // res.status(400).json({ message: 'Login required' });
    //   return reject({
    //     statusCode: 400,
    //     response: {
    //       message: 'Login required'
    //     }
    //   })
    // }
    return resolve();
  });
}