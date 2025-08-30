const axios = require('axios');

const testHealthcareAPI = async () => {
  try {
    console.log('Testing Healthcare Provider API...');
    
    // Test with headache symptoms
    const response = await axios.post('http://localhost:5500/api/healthcare-providers', {
      symptoms: 'I have a severe headache and fever',
      location: 'New York',
      currentLocation: { lat: 40.7128, lng: -74.0060 }
    });
    
    console.log('API Response:', JSON.stringify(response.data, null, 2));
    console.log('Number of providers found:', response.data.providers.length);
    console.log('Recommended specialties:', response.data.specialties);
    
    // Test with different symptoms
    console.log('\nTesting with different symptoms...');
    const response2 = await axios.post('http://localhost:5500/api/healthcare-providers', {
      symptoms: 'chest pain and heart palpitations',
      location: 'Los Angeles',
      currentLocation: { lat: 34.0522, lng: -118.2437 }
    });
    
    console.log('API Response 2:', JSON.stringify(response2.data, null, 2));
    console.log('Number of providers found:', response2.data.providers.length);
    console.log('Recommended specialties:', response2.data.specialties);
    
  } catch (error) {
    console.error('API Error:', error.response?.data || error.message);
  }
};

testHealthcareAPI();
