exports.setPermission = function(req, res) {
  if (req.user.type == 'Admin') {
    req.user.access = 'full';
  } else {
    req.user.access = 'simple';
  }
  // console.log(req.user)
}