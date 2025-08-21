const ClientModel = require('../models/client');

async function getClients() {
    return await ClientModel.getAllClient();
}

async function createClient(clientData) {
    return await ClientModel.insertClient(clientData);
}
async function getClientById(clientId) {
    return await ClientModel.getClientbyId(clientId);
}
async function updateClient(clientData) {
    return await ClientModel.updateClient(clientData);
}

module.exports = { getClients, createClient, getClientById, updateClient };