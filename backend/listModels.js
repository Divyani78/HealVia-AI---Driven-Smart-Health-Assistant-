require("dotenv").config();
const axios = require("axios");

const apiKey = process.env.GEMINI_API_KEY;

async function listModels() {
  try {
    const response = await axios.get(
      "https://generativelanguage.googleapis.com/v1beta/models",
      {
        headers: {
          "Content-Type": "application/json",
        },
        params: {
          key: apiKey,
        },
      }
    );

    const fs = require('fs');
    const models = response.data.models;
    let output = '';
    
    models.forEach((model) => {
      output += `Model: ${model.name}\n`;
      output += `  Description: ${model.description}\n`;
      output += `  Generation Methods: ${model.supportedGenerationMethods}\n`;
      output += "-----------------------------\n";
    });
    
    fs.writeFileSync('models_output.txt', output);
  } catch (error) {
    const fs = require('fs');
    fs.writeFileSync('models_output.txt', `Failed to fetch models: ${error.message}`);
  }
}

listModels();
