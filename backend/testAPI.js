const axios = require('axios');

const testAPI = async () => {
  try {
    const response = await axios.post('http://localhost:5500/api/health/analysis', {
      problem: 'headache'
    });
    
    console.log('API Response:', JSON.stringify(response.data, null, 2));
    console.log('Analysis text:', response.data.analysis);
  } catch (error) {
    console.error('API Error:', error.response?.data || error.message);
  }
};

testAPI();
