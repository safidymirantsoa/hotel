const prixService = require('../services/PrixService');

async function updatePrice(req, res){
    try {
        const prix = await prixService.updatePrice(req.body);
        res.status(201).json(reservation);
    } catch (err) {
        res.status(500).json({ error: 'Erreur lors de la modification du prix' });
    }
}

module.exports= {updatePrice};