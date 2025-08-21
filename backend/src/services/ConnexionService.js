const connexionModel = require('../models/admin_users');

async function checkLogin(loginData){
    return await connexionModel.getAdminbyNameandpwd(loginData);
}

module.exports = { checkLogin };