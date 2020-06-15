exports.checkLogged = function(req, res) {
  // return new Promise((resolve, reject) => {
    req.user = {};
    req.user.type = 'Common';
    // console.log(req.user)
    // for(let i = 0; i < 10000000; i++) {
    //   if(i % 10 == 0) console.log(i)
    // }
    // if (req.user.type != 'Admin') {
      // res.status(400).json({ message: 'Login required' });
    //   return reject({
    //     statusCode: 400,
    //     response: {
    //       message: 'Login required'
    //     }
    //   })
    // }
    // return resolve();
  // });
}