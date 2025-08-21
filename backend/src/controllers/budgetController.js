const budgetService = require('../services/BudgetService');

async function createBudgetType(req, res) {
    try {
        const { libelle } = req.body;
        const budgetType = await budgetService.createBudgetType(libelle);
        res.status(201).json(budgetType);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}
async function getBudgetTypeById(req, res) {
    try {
        const { id } = req.params;
        const budgetType = await budgetService.getBudgetTypeById(id);
        if (!budgetType) {
            return res.status(404).json({ error: 'Budget type not found' });
        }
        res.status(200).json(budgetType);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}
async function getAllBudgetTypes(req, res) {
    try {
        const budgetTypes = await budgetService.getAllBudgetTypes();
        res.status(200).json(budgetTypes);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}
async function createBudgetPrevision(req, res) {
    try {
        const budgetPrevision = await budgetService.createBudgetPrevision(req.body);
        res.status(201).json(budgetPrevision);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}
async function getBudgetPrevisionById(req, res) {
    try {
        const { id } = req.params;
        const budgetPrevision = await budgetService.getBudgetPrevisionById(id);
        if (!budgetPrevision) {
            return res.status(404).json({ error: 'Budget prevision not found' });
        }
        res.status(200).json(budgetPrevision);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}
async function getAllBudgetPrevisions(req, res) {
    try {
        const budgetPrevisions = await budgetService.getAllBudgetPrevisions();
        res.status(200).json(budgetPrevisions);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}
async function getBudgetPrevisionByHotel(req, res) {
    try {
        const { hotelId } = req.params;
        const budgetPrevisions = await budgetService.getBudgetPrevisionByHotel(hotelId);
        res.status(200).json(budgetPrevisions);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}
async function createBudgetRealisation(req, res) {
    try {
        const budgetRealisation = await budgetService.createBudgetRealisation(req.body);
        res.status(201).json(budgetRealisation);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}
async function getBudgetRealisationById(req, res) {
    try {
        const { id } = req.params;
        const budgetRealisation = await budgetService.getBudgetRealisationById(id);
        if (!budgetRealisation) {
            return res.status(404).json({ error: 'Budget realisation not found' });
        }
        res.status(200).json(budgetRealisation);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}
async function getAllBudgetRealisations(req, res) {
    try {
        const budgetRealisations = await budgetService.getAllBudgetRealisations();
        res.status(200).json(budgetRealisations);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}
async function getBudgetRealisationByHotel(req, res) {
    try {
        const { hotelId } = req.params;
        const budgetRealisations = await budgetService.getBudgetRealisationByHotel(hotelId);
        res.status(200).json(budgetRealisations);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}
async function createBudgetInvestissement(req, res) {
    try {
        const { id_hotel, description, amount, date } = req.body;
        const investissement = await budgetService.createBudgetInvestissement({ id_hotel, description, amount, date });
        res.status(201).json(investissement);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}
async function getInvestissementById(req, res) {
    try {
        const { id } = req.params;
        const investissement = await budgetService.getInvestissementById(id);
        if (!investissement) {
            return res.status(404).json({ error: 'Investissement not found' });
        }
        res.status(200).json(investissement);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}
async function getAllInvestissements(req, res) {
    try {
        const investissements = await budgetService.getAllInvestissements();
        res.status(200).json(investissements);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}
async function getInvestissementsByHotel(req, res){
    try {
        const { hotelId } = req.params;
        const investissements = await budgetService.getInvestissementsByHotelId(hotelId);
        res.status(200).json(investissements);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}
module.exports = { createBudgetType, getBudgetTypeById, getAllBudgetTypes, 
    createBudgetPrevision, getBudgetPrevisionById, getAllBudgetPrevisions, getBudgetPrevisionByHotel,
    createBudgetRealisation, getBudgetRealisationById, getAllBudgetRealisations, getBudgetRealisationByHotel,
    createBudgetInvestissement, getInvestissementById, getAllInvestissements, getInvestissementsByHotel
};