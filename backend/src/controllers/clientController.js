const clientService = require('../services/ClientService');

async function getClients(req, res) {
    try {
        const clients = await clientService.getClients();
        res.status(200).json(clients);
    } catch (error) {
        console.error('Error fetching clients:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}
async function getClientById(req, res) {
    const clientId = req.params.id;
    try {
        const client = await clientService.getClientById(clientId);
        if (!client) {
            return res.status(404).json({ message: 'Client not found' });
        }
        res.status(200).json(client);
    } catch (error) {
        console.error('Error fetching client:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}
async function createClient(req, res) {
    const clientData = req.body;
    try {
        const newClient = await clientService.createClient(clientData);
        res.status(201).json(newClient);
    } catch (error) {
            if (error.code === '23505') {
                res.status(400).json({ message: 'Email déjà utilisé' });
            } else {
                console.error('Error creating client:', error);
                res.status(500).json({ message: 'Internal server error' });
            }
        
    }
}
async function updateClient(req, res) {
    const clientData = req.body;
    clientData.id_client = req.params.id_client;
    try {
        const updatedClient = await clientService.updateClient(clientData);
        if (!updatedClient) {
            return res.status(404).json({ message: 'Client not found' });
        }
        res.status(200).json(updatedClient);
    } catch (error) {
        console.error('Error updating client:', error);
        res.status(500).json({ message: 'Internal server error' });
    }   
}
module.exports = { getClients, getClientById, createClient, updateClient };