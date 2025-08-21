const fs = require('fs');
const { NlpManager } = require('node-nlp');

const manager = new NlpManager({ languages: ['fr'], forceNER: true });

async function trainNLP() {
    const rawData = fs.readFileSync('./src/chatbot/intents.json');
    const intents = JSON.parse(rawData);

    for (const intentData of intents) {
        for (const utterance of intentData.utterances) {
            manager.addDocument('fr', utterance, intentData.intent);
        }
        if (Array.isArray(intentData.answers)) { 
            for (const answer of intentData.answers) {
                manager.addAnswer('fr', intentData.intent, answer);
            }
        }
    }

    await manager.train();
    manager.save();
    return manager;
}

module.exports = trainNLP;
