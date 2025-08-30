const axios = require('axios');

// Map symptoms to Google Maps Place Types
const symptomToPlaceTypes = {
  'headache': ['hospital', 'doctor', 'health'],
  'fever': ['hospital', 'clinic', 'doctor'],
  'cough': ['hospital', 'clinic', 'doctor', 'pulmonologist'],
  'cold': ['clinic', 'doctor', 'pharmacy'],
  'flu': ['hospital', 'clinic', 'doctor'],
  'pain': ['hospital', 'clinic', 'pain_management', 'orthopedist'],
  'allergy': ['allergist', 'clinic', 'doctor'],
  'skin': ['dermatologist', 'clinic', 'doctor'],
  'heart': ['cardiologist', 'hospital', 'clinic'],
  'stomach': ['gastroenterologist', 'hospital', 'clinic'],
  'eye': ['ophthalmologist', 'optometrist', 'clinic'],
  'ear': ['ent_specialist', 'clinic', 'hospital'],
  'bone': ['orthopedist', 'hospital', 'clinic'],
  'mental': ['psychiatrist', 'psychologist', 'mental_health_clinic'],
  'pregnancy': ['obstetrician', 'gynecologist', 'hospital'],
  'child': ['pediatrician', 'childrens_hospital', 'clinic'],
  'elderly': ['geriatrician', 'hospital', 'clinic']
};

// Get place types based on symptoms
const getPlaceTypesFromSymptoms = (symptoms) => {
  const lowerSymptoms = symptoms.toLowerCase();
  const placeTypes = new Set(['hospital', 'clinic', 'doctor']);
  
  // Map symptoms to place types
  for (const [symptom, types] of Object.entries(symptomToPlaceTypes)) {
    if (lowerSymptoms.includes(symptom)) {
      types.forEach(type => placeTypes.add(type));
    }
  }
  
  return Array.from(placeTypes);
};

// Search Google Maps Places API for healthcare providers
const searchGoogleMapsPlaces = async (query, location, radius = 5000) => {
  try {
    const apiKey = process.env.GOOGLE_MAPS_API_KEY;
    if (!apiKey) {
      throw new Error('Google Maps API key not configured');
    }

    const baseUrl = 'https://maps.googleapis.com/maps/api/place/textsearch/json';
    const params = new URLSearchParams({
      query: `${query} in ${location}`,
      key: apiKey,
      radius: radius.toString(),
      type: 'health'
    });

    const response = await axios.get(`${baseUrl}?${params}`);
    
    if (response.data.status === 'OK') {
      return response.data.results.map(place => ({
        name: place.name,
        type: place.types?.[0] || 'healthcare',
        address: place.formatted_address,
        distance: place.distance ? `${(place.distance / 1000).toFixed(1)} km` : 'Distance unknown',
        rating: place.rating || 'No rating',
        phone: place.formatted_phone_number || '',
        website: place.website || '',
        place_id: place.place_id,
        location: place.geometry?.location
      }));
    } else if (response.data.status === 'ZERO_RESULTS') {
      return [];
    } else {
      throw new Error(`Google Maps API error: ${response.data.status}`);
    }
  } catch (error) {
    console.error('Google Maps API error:', error.message);
    throw error;
  }
};

// Get place details for more information
const getPlaceDetails = async (placeId) => {
  try {
    const apiKey = process.env.GOOGLE_MAPS_API_KEY;
    const baseUrl = 'https://maps.googleapis.com/maps/api/place/details/json';
    const params = new URLSearchParams({
      place_id: placeId,
      key: apiKey,
      fields: 'name,formatted_address,formatted_phone_number,website,rating,opening_hours,types'
    });

    const response = await axios.get(`${baseUrl}?${params}`);
    
    if (response.data.status === 'OK') {
      return response.data.result;
    }
    return null;
  } catch (error) {
    console.error('Error getting place details:', error);
    return null;
  }
};

const axios = require('axios');

// Existing code above...

exports.reverseGeocode = async (req, res) => {
  try {
    const { lat, lng } = req.query;
    if (!lat || !lng) {
      return res.status(400).json({ error: 'Latitude and longitude are required' });
    }

    const apiKey = process.env.GOOGLE_MAPS_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'Google Maps API key not configured' });
    }

    const baseUrl = 'https://maps.googleapis.com/maps/api/geocode/json';
    const params = new URLSearchParams({
      latlng: `${lat},${lng}`,
      key: apiKey
    });

    const response = await axios.get(`${baseUrl}?${params}`);

    if (response.data.status === 'OK' && response.data.results.length > 0) {
      return res.json({ formatted_address: response.data.results[0].formatted_address });
    } else {
      return res.status(404).json({ error: 'No address found for the given coordinates' });
    }
  } catch (error) {
    console.error('Error in reverseGeocode:', error.message);
    res.status(500).json({ error: 'Failed to reverse geocode coordinates' });
  }
};

// Existing findHealthcareProviders function below unchanged
exports.findHealthcareProviders = async (req, res) => {
  try {
    const { symptoms, location, currentLocation } = req.body;
    
    if (!symptoms || !location) {
      return res.status(400).json({
        error: 'Symptoms and location are required'
      });
    }
    
    console.log('Finding healthcare providers for:', { symptoms, location });
    
    // Get place types based on symptoms
    const placeTypes = getPlaceTypesFromSymptoms(symptoms);
    console.log('Searching for place types:', placeTypes);
    
    let providers = [];
    
    // Try to use Google Maps API if key is available
    if (process.env.GOOGLE_MAPS_API_KEY) {
      try {
        // Search for each place type
        for (const type of placeTypes) {
          const results = await searchGoogleMapsPlaces(type, location);
          providers = [...providers, ...results];
        }
        
        // Remove duplicates by place_id
        const uniqueProviders = providers.filter((provider, index, self) =>
          index === self.findIndex(p => p.place_id === provider.place_id)
        );
        
        providers = uniqueProviders.slice(0, 12); // Limit to 12 results
        
      } catch (apiError) {
        console.warn('Google Maps API failed, using fallback data:', apiError.message);
        // Fall back to mock data if API fails
        providers = getMockHealthcareProviders(placeTypes, location);
      }
    } else {
      console.warn('Google Maps API key not configured, using mock data');
      providers = getMockHealthcareProviders(placeTypes, location);
    }
    
    res.json({
      success: true,
      providers: providers,
      searchLocation: location,
      timestamp: new Date().toISOString(),
      usingGoogleMaps: !!process.env.GOOGLE_MAPS_API_KEY
    });
    
  } catch (error) {
    console.error('Error finding healthcare providers:', error);
    res.status(500).json({
      error: 'Failed to find healthcare providers',
      message: error.message
    });
  }
};

// Fallback mock data function
const getMockHealthcareProviders = (placeTypes, location) => {
  const providers = [];
  const types = ['Hospital', 'Clinic', 'Medical Center', 'Doctor\'s Office'];
  
  placeTypes.forEach(type => {
    for (let i = 1; i <= 3; i++) {
      providers.push({
        name: `${type.charAt(0).toUpperCase() + type.slice(1)} Center ${i}`,
        type: types[Math.floor(Math.random() * types.length)],
        specialty: type,
        address: `${Math.floor(Math.random() * 1000)} Main St, ${location}`,
        distance: `${(Math.random() * 10 + 1).toFixed(1)} km`,
        rating: (Math.random() * 2 + 3).toFixed(1),
        phone: `+1-555-${Math.floor(Math.random() * 1000).toString().padStart(4, '0')}`,
        website: `https://${type.toLowerCase().replace(/\s+/g, '')}center${i}.com`,
        place_id: `mock_${type}_${i}`
      });
    }
  });
  
  return providers.sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance)).slice(0, 9);
};

// Export for testing
exports.getPlaceTypesFromSymptoms = getPlaceTypesFromSymptoms;
exports.searchGoogleMapsPlaces = searchGoogleMapsPlaces;
