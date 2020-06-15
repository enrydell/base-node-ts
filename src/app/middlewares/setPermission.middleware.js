exports.setPermission = function(req, res) {
  // return new Promise((resolve, reject) => {
    if (req.user.type == 'Admin') {
      req.user.access = 'full';
    } else {
      req.user.access = 'simple';
    }
    // console.log(req.user)
    // return resolve();
  // });
}