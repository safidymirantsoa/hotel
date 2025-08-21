const prixModel = require('../models/prix');

async function updatePrice(priceData){
    const prix= await prixModel.newPrice(priceData);
    const update = await prixModel.updatePrice(priceData);
    return prix;
}
module.exports= { updatePrice };