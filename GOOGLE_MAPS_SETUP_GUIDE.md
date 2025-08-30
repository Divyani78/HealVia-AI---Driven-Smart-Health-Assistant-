# Google Maps API Setup Guide for Healvia

This guide will help you set up Google Maps API keys for the FindDoctor functionality.

## Step 1: Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable billing for the project (Google Maps APIs require billing)

## Step 2: Enable Required APIs

Enable the following APIs in your Google Cloud Console:

1. **Places API** - For searching healthcare providers
2. **Geolocation API** - For detecting user's current location
3. **Maps JavaScript API** - For the map interface

To enable an API:
- Go to "APIs & Services" > "Library"
- Search for each API and click "Enable"

## Step 3: Create API Keys

1. Go to "APIs & Services" > "Credentials"
2. Click "Create Credentials" > "API Key"
3. Copy the generated API key
4. Restrict the API key for security:
   - Application restrictions: "HTTP referrers" (for frontend) or "None" (for backend)
   - API restrictions: Restrict key to "Places API", "Geolocation API", and "Maps JavaScript API"

## Step 4: Configure Environment Variables

### Frontend Configuration
Update `frontend/.env` file:
```env
REACT_APP_GOOGLE_MAPS_API_KEY=your_actual_frontend_api_key_here
REACT_APP_API_URL=http://localhost:5500
```

### Backend Configuration  
Update `backend/.env` file:
```env
GOOGLE_MAPS_API_KEY=your_actual_backend_api_key_here
PORT=5500
NODE_ENV=development
```

## Step 5: Restart Development Servers

After updating the environment variables, restart both servers:

```bash
# Restart backend server
cd backend
npm start

# Restart frontend server (in a new terminal)
cd frontend
npm start
```

## Step 6: Test the Configuration

1. Open the FindDoctor page in your browser
2. The error message should disappear if the API key is valid
3. You should be able to detect location and search for healthcare providers

## Troubleshooting

### Common Issues:

1. **API not enabled**: Make sure all required APIs are enabled in Google Cloud Console
2. **Billing not set up**: Google Maps APIs require a billing account
3. **API key restrictions**: Check if your API key restrictions are too strict
4. **Quota exceeded**: Check your usage quotas in Google Cloud Console

### Error Messages:

- **"Google Maps API key not configured"**: Environment variables are not set
- **"Failed to load Google Maps API"**: API key is invalid or APIs are not enabled
- **"This API project is not authorized to use this API"**: Required APIs are not enabled

## Security Notes

- Never commit actual API keys to version control
- Use different API keys for development and production
- Restrict API keys to specific domains and APIs
- Monitor usage in Google Cloud Console to prevent unexpected charges

## Support

If you encounter issues:
1. Check the Google Cloud Console for error details
2. Verify API quotas and billing status
3. Consult Google Maps API documentation
