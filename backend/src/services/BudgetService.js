const budgetModel = require('../models/budget');

async function createBudgetType(libelle) {
    return await budgetModel.insertBudgetType({ libelle });
}
async function getBudgetTypeById(id) {
    return await budgetModel.getBudgetTypeById(id);
}
async function getAllBudgetTypes() {
    return await budgetModel.getAllBudgetTypes();
}
async function createBudgetPrevision(previsionData) {
    return await budgetModel.insertBudgetPrevision(previsionData);
}
async function getBudgetPrevisionById(id) {
    return await budgetModel.getBudgetPrevisionById(id);
}
async function getAllBudgetPrevisions() {
    return await budgetModel.getAllBudgetPrevisions();
}
async function getBudgetPrevisionByHotel(hotelId) {
    return await budgetModel.getBudgetPrevisionByHotel(hotelId);
}
async function createBudgetRealisation(realisationData) {
    return await budgetModel.insertBudgetRealisation(realisationData);
}
async function getBudgetRealisationById(id) {
    return await budgetModel.getBudgetRealisationById(id);
}
async function getAllBudgetRealisations() {
    return await budgetModel.getAllBudgetRealisations();
}
async function getBudgetRealisationByHotel(hotelId) {
    return await budgetModel.getBudgetRealisationByHotel(hotelId);
}
async function createBudgetInvestissement(investissementData) {
    return await budgetModel.insertBudgetInvestissement(investissementData);
}
async function getInvestissementById(id) {
    return await budgetModel.getInvestissementById(id);
}
async function getAllInvestissements() {
    return await budgetModel.getAllInvestissements();
}
async function getInvestissementsByHotelId(hotelId) {
    return await budgetModel.getInvestissementsByHotelId(hotelId);
}

module.exports = { createBudgetType, getBudgetTypeById, getAllBudgetTypes, 
    createBudgetPrevision, getBudgetPrevisionById, getAllBudgetPrevisions, getBudgetPrevisionByHotel,
    createBudgetRealisation, getBudgetRealisationById, getAllBudgetRealisations, getBudgetRealisationByHotel,
    createBudgetInvestissement, getInvestissementById, getAllInvestissements, getInvestissementsByHotelId
 };
