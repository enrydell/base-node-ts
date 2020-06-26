const expiresIn = '1d', algorithm = 'RS256';

module.exports = {

  /**
   * List here the variables that must be filtered from the logging
   */
  filterOut: ['password'],

  /**
   * If you need to do something to the params before processing them,
   * like decrypting them.
   * But, the params listed above will still be filtered out.
   */
  manipulateParams: function(params) {
    return params;
  },

  /**
   * JWT Sign Options to create the token
   */
  jwtSignOptions: {
    expiresIn,
    algorithm
  },

  /**
   * JWT Verify Options to check if the token is valid and retrieve the info.
   * The algorithm may be an array
   */
  jwtVerifyOptions: {
    expiresIn,
    algorithm: [algorithm]
  },

  /**
   * Application Mailer general config
   */
  mailerConfig: {
    from: '"You" <your@email.com.br>',
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: {
      user: 'your@email.com.br',
      pass: 'yourpassword'
    },
    devSend: false
  }
}