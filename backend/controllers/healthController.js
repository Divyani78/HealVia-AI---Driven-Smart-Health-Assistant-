const aiService = require('../services/aiService');

module.exports = {
  // Get comprehensive health analysis including medicines, causes, and remedies
  getHealthAnalysis: async (req, res) => {
    try {
      const { problem } = req.body;
      
      if (!problem || problem.trim().length === 0) {
        return res.status(400).json({ 
          error: 'Health problem description is required' 
        });
      }

      const aiResponse = await aiService.askAI(problem, 'general');
      
      res.json({
        success: true,
        analysis: aiResponse,
        timestamp: new Date().toISOString(),
        disclaimer: "This information is for educational purposes only. Always consult a healthcare professional for medical advice."
      });

    } catch (error) {
      console.error('Health analysis error:', error);
      res.status(500).json({ 
        error: 'Failed to analyze health issue. Please try again later.' 
      });
    }
  },

  // Get specific medicine suggestions
  getMedicineSuggestions: async (req, res) => {
    try {
      const { problem } = req.body;
      
      if (!problem || problem.trim().length === 0) {
        return res.status(400).json({ 
          error: 'Health problem description is required' 
        });
      }

      const aiResponse = await aiService.askAI(problem, 'medicine');
      
      res.json({
        success: true,
        medicines: aiResponse,
        timestamp: new Date().toISOString(),
        disclaimer: "Consult a doctor before taking any medication. This is not medical advice."
      });

    } catch (error) {
      console.error('Medicine suggestion error:', error);
      res.status(500).json({ 
        error: 'Failed to get medicine suggestions. Please try again later.' 
      });
    }
  },

  // Get home remedies (existing functionality enhanced)
  getRemedies: async (req, res) => {
    try {
      const { problem } = req.body;
      
      if (!problem || problem.trim().length === 0) {
        return res.status(400).json({ 
          error: 'Health problem description is required' 
        });
      }

      const aiResponse = await aiService.askAI(problem, 'remedies');
      
      res.json({
        success: true,
        remedies: aiResponse,
        timestamp: new Date().toISOString(),
        disclaimer: "These remedies are suggestions only. Discontinue if any adverse effects occur."
      });

    } catch (error) {
      console.error('Remedies error:', error);
      res.status(500).json({ 
        error: 'Failed to get remedies. Please try again later.' 
      });
    }
  }
};
