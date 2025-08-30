import React, { useState } from 'react';
import './HomeRemedies.css';

const symptomTags = ['Headache', 'Fever', 'Cold', 'Cough', 'Sore Throat', 'Nausea', 'Indigestion', 'Insomnia'];

const HomeRemedies = () => {
  const [input, setInput] = useState('');
  const [analysisResult, setAnalysisResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleTagClick = (tag) => {
    const formattedInput = input.toLowerCase();
    if (!formattedInput.includes(tag.toLowerCase())) {
      setInput((prev) => (prev ? `${prev}, ${tag}` : tag));
    }
  };

  const handleSearch = async () => {
    if (!input.trim()) return;

    setLoading(true);
    setError('');
    setAnalysisResult(null);
    
    try {
      const res = await fetch('http://localhost:5500/api/health/remedies', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ problem: input.trim() }),
      });

      const data = await res.json();
      
      if (data.success && data.remedies) {
        setAnalysisResult({
          text: data.remedies,
          timestamp: data.timestamp,
          disclaimer: data.disclaimer
        });
      } else {
        setError('No remedies available. Please try again.');
      }
    } catch (err) {
      console.error('Error fetching home remedies:', err);
      setError('Error connecting to the server. Please check if the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handleClearInput = () => {
    setInput('');
    setAnalysisResult(null);
    setError('');
  };

  // Function to format the AI response with better styling
  const formatAnalysisText = (text) => {
    if (!text) return null;
    
    // Try to split by sections with various header formats
    const sectionPatterns = [
      /\*\*([^*]+)\*\*:/g,        // **HEADER:** 
      /\*\*([^*]+)\*\*/g,         // **HEADER**
      /([A-Z][A-Z\s]+):/g,        // HEADER:
      /([A-Z][A-Z\s]+)\n/g        // HEADER (followed by newline)
    ];
    
    let formattedSections = [];
    let remainingText = text;
    
    // Try each pattern to find sections
    for (const pattern of sectionPatterns) {
      const match = pattern.exec(remainingText);
      if (match) {
        const sectionTitle = match[1].trim();
        const sectionStart = match.index + match[0].length;
        let sectionContent = remainingText.substring(sectionStart);
        
        // Find the next section or end of text
        let nextSectionMatch = null;
        for (const nextPattern of sectionPatterns) {
          const nextMatch = nextPattern.exec(remainingText.substring(sectionStart + 1));
          if (nextMatch && (!nextSectionMatch || nextMatch.index < nextSectionMatch.index)) {
            nextSectionMatch = nextMatch;
          }
        }
        
        if (nextSectionMatch) {
          sectionContent = remainingText.substring(sectionStart, sectionStart + nextSectionMatch.index);
        }
        
        formattedSections.push(
          <div key={`${sectionTitle}-${formattedSections.length}`} className="analysis-section">
            <h3 className="section-title">{sectionTitle}</h3>
            <div className="section-content">
              {sectionContent.split('\n').map((line, index) => (
                line.trim() && (
                  <p key={index} className="analysis-line">
                    {line.replace(/^[•\-]\s*/, '• ').trim()}
                  </p>
                )
              ))}
            </div>
          </div>
        );
        
        remainingText = remainingText.substring(sectionStart + sectionContent.length);
        break;
      }
    }
    
    // If no sections found, display the entire text as a single section
    if (formattedSections.length === 0) {
      return (
        <div className="analysis-section">
          <h3 className="section-title">Home Remedies</h3>
          <div className="section-content">
            {text.split('\n').map((line, index) => (
              line.trim() && (
                <p key={index} className="analysis-line">
                  {line.replace(/^[•\-]\s*/, '• ').trim()}
                </p>
              )
            ))}
          </div>
        </div>
      );
    }
    
    return formattedSections;
  };

  return (
    <div className="remedies-container">
      <h2>Home Remedies & Natural Solutions</h2>
      <p className="subtitle">Discover safe and effective home remedies for common health issues</p>

      <div className="search-section">
        <div className="input-wrapper">
          <input
            type="text"
            placeholder="Describe your symptoms or health issue (e.g., headache, cold, indigestion)..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            className="search-input"
          />
          {input && (
            <span className="clear-btn" onClick={handleClearInput}>×</span>
          )}
        </div>
        <button onClick={handleSearch} className="search-button" disabled={loading}>
          {loading ? 'Finding Remedies...' : 'Find Remedies'}
        </button>
      </div>

      <div className="tags-container">
        <p className="tags-label">Common issues:</p>
        {symptomTags.map((tag) => (
          <button key={tag} className="tag" onClick={() => handleTagClick(tag)}>
            {tag} <span className="plus">+</span>
          </button>
        ))}
      </div>

      <div className="results-section">
        {loading && (
          <div className="loading">
            <div className="spinner"></div>
            <p>Finding natural remedies with Gemini AI...</p>
          </div>
        )}

        {error && (
          <div className="error-message">
            <p>{error}</p>
          </div>
        )}

        {analysisResult && (
          <div className="analysis-result">
            <div className="analysis-header">
              <h3>Home Remedies Suggestions</h3>
              <span className="timestamp">
                Generated: {new Date(analysisResult.timestamp).toLocaleString()}
              </span>
            </div>
            
            <div className="analysis-content">
              {formatAnalysisText(analysisResult.text)}
            </div>

            <div className="disclaimer">
              <p>⚠️ {analysisResult.disclaimer}</p>
            </div>
          </div>
        )}

        {!loading && !error && !analysisResult && (
          <div className="placeholder">
            <p>Enter your symptoms above to discover natural home remedies including:</p>
            <ul>
              <li>• Herbal remedies and teas</li>
              <li>• Dietary suggestions</li>
              <li>• Lifestyle adjustments</li>
              <li>• Safe home treatments</li>
              <li>• When to seek professional help</li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default HomeRemedies;
