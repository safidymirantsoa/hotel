const hotelService = require('../services/ConnexionService');

async function loginCheck(req, res){
    try {
        const admin = hotelService.checkLogin(req.body);
        if (admin) {
            res.status(200).json({ message: 'Connexion réussie', admin });
        } else {
            res.status(401).json({ message: 'identifiant ou mot de passe refusé' });
        }
    } catch (err) {
        res.status(500).json({ error: 'Erreur lors de la récupération de votre identifiant' });  
    }
}
 module.exports = { loginCheck };