const { GoogleGenerativeAI } = require("@google/generative-ai");
require("dotenv").config();

console.log("Using API Key:", process.env.GOOGLE_API_KEY);
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);

// Rule-based fallback for common symptoms when API is unavailable
const getFallbackSuggestions = (problem) => {
  const lowerProblem = problem.toLowerCase();
  let suggestions = [];
  const symptomMap = {
    headache: [
      "• Rest in a quiet, dark room",
      "• Stay hydrated with water",
      "• Consider over-the-counter pain relievers like acetaminophen or ibuprofen",
      "• Apply a cool compress to forehead",
    ],
    fever: [
      "• Stay well-hydrated with water and electrolyte drinks",
      "• Rest and get plenty of sleep",
      "• Consider acetaminophen or ibuprofen to reduce fever",
      "• Use cool compresses on forehead and neck",
    ],
    cough: [
      "• Stay hydrated with warm liquids like tea with honey",
      "• Use cough drops or hard candy to soothe throat",
      "• Consider over-the-counter cough syrup if needed",
      "• Use a humidifier to moisten air",
    ],
    cold: [
      "• Get plenty of rest",
      "• Stay hydrated with water, tea, and soup",
      "• Use saline nasal spray for congestion",
      "• Consider vitamin C supplements",
    ],
    nausea: [
      "• Sip ginger tea or ginger ale",
      "• Eat small, bland meals (crackers, toast)",
      "• Avoid strong smells and fatty foods",
      "• Get fresh air and rest",
    ],
    pain: [
      "• Rest the affected area",
      "• Apply ice pack for 15-20 minutes",
      "• Consider over-the-counter pain relievers",
      "• Gentle stretching if appropriate",
    ],
  };

  // Check for matching symptoms
  for (const [symptom, remedies] of Object.entries(symptomMap)) {
    if (lowerProblem.includes(symptom)) {
      suggestions.push(`**For ${symptom}:**`);
      suggestions.push(...remedies);
      suggestions.push(""); // spacing
    }
  }

  if (suggestions.length === 0) {
    return `I understand you're experiencing: "${problem}".\n\nFor personalized medical advice, please consult a healthcare professional. This information is for general guidance only.\n\n**When to seek medical help:**\n• Severe or worsening symptoms\n• Difficulty breathing\n• High fever that doesn't improve\n• Symptoms lasting more than a few days`;
  }

  suggestions.push(
    "\n**⚠️ Important:** Always consult a healthcare professional for proper medical advice. This is general information only."
  );

  return suggestions.join("\n");
};

// Generate appropriate prompt based on the input type
const generatePrompt = (problem, promptType = 'general') => {
  switch (promptType) {
    case 'medicine':
      return `
You are a medical information assistant. A user reports: "${problem}".

Provide **MEDICATION SUGGESTIONS ONLY** with the following structure:

---

🚨 Medical Disclaimer (always at the start):
"This information is for educational purposes only and is not a substitute for professional medical advice. Always consult a doctor or licensed healthcare provider for diagnosis and treatment."

---

### MEDICINE SUGGESTIONS (Educational Only)
- List commonly used over-the-counter (OTC) medicines for this symptom
- Include both brand names and generic names
- Provide typical dosage ranges (note: actual dosage varies by age, condition, and must be confirmed by doctor/pharmacist)
- Mention precautions (who should avoid it, e.g., pregnancy, children, chronic conditions)
- List common side effects
- Include any important drug interactions

---

🚨 Medical Disclaimer (always at the end):
"Consult a healthcare professional before taking any medication. This is not medical advice."
`;

    case 'remedies':
      return `
You are a health and wellness assistant. A user reports: "${problem}".

Provide **HOME AND NATURAL REMEDIES ONLY** with the following structure:

---

⚠️ Safety Disclaimer (always at the start):
"These are general suggestions only. Discontinue if any adverse effects occur. Always consult a healthcare professional for medical advice."

---

### HOME REMEDIES (Natural Approaches)
- List safe, evidence-based home remedies
- Include natural ingredients commonly found at home
- Provide clear preparation instructions
- Mention expected benefits and timeframes
- Include any safety precautions
- Suggest lifestyle adjustments that may help

---

### WHEN TO SEE A DOCTOR
- List warning signs that require professional medical attention
- Suggest when home remedies are not sufficient

---

⚠️ Safety Disclaimer (always at the end):
"These remedies are suggestions only. Individual results may vary. Seek professional help for persistent or severe symptoms."
`;

    default:
      return `
You are a health information assistant. A user reports: "${problem}".

Provide an **educational summary only** with the following structure:

---

🚨 Medical Disclaimer (always at the start):
"This information is for educational purposes only and is not a substitute for professional medical advice. Always consult a doctor or licensed healthcare provider for diagnosis and treatment."

---

### 1. COMMONLY USED MEDICINES (Educational Only)
- Mention commonly used over-the-counter (OTC) medicines for this symptom (use both brand names and generic names).
- Explain the purpose of each medicine (e.g., pain relief, fever reduction, allergy relief).
- Provide general information on typical dosage ranges (remind that actual dosage varies by age, condition, and must be confirmed by a doctor/pharmacist).
- Mention precautions (who should avoid it, e.g., pregnancy, children, chronic disease) and common side effects.

---

### 2. POSSIBLE COMMON CAUSES (Educational Only)
- List 2–3 common health conditions that may cause this symptom.
- Give a short, simplified explanation of each condition.

---

### 3. HOME CARE SUGGESTIONS
- Provide general self-care tips
- Suggest when to seek medical attention

---

🚨 Medical Disclaimer (always at the end):
"This information is for educational purposes only and is not a substitute for professional medical advice. Always consult a doctor or licensed healthcare provider for diagnosis and treatment."
`;
  }
};

exports.askAI = async (problem, promptType = 'general') => {
  try {
    // First try Gemini API
    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-pro-latest",
    });

    const prompt = generatePrompt(problem, promptType);

    console.log("Calling Gemini API with prompt...");
    const result = await model.generateContent(prompt);

    let text = "";

    // Safely extract response text
    if (result?.response?.candidates?.[0]?.content?.parts) {
      text = result.response.candidates[0].content.parts
        .map((p) => p.text || "")
        .join("\n");
    } else if (result?.response?.text) {
      text = result.response.text();
    } else {
      throw new Error("Empty response from Gemini API");
    }

    console.log("Gemini API response received successfully");
    return text;
  } catch (error) {
    console.error("Gemini API Error:", error.message);    
    // Use fallback suggestions when API fails
    return getFallbackSuggestions(problem);
  }
};
