
import { GoogleGenAI, Type } from "@google/genai";
import { RetroItem, RetroSummary, RetroCategory } from "../types";

export const generateRetroSummary = async (items: RetroItem[]): Promise<RetroSummary> => {
  // Fix: Initializing GoogleGenAI with named parameter as per guidelines
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const keepItems = items.filter(i => i.category === RetroCategory.KEEP).map(i => i.content).join('\n- ');
  const stopItems = items.filter(i => i.category === RetroCategory.STOP).map(i => i.content).join('\n- ');
  const startItems = items.filter(i => i.category === RetroCategory.START).map(i => i.content).join('\n- ');

  const prompt = `
    Analyze the following team retrospective feedback:
    
    KEEP DOING (Things working well):
    - ${keepItems || 'No items'}
    
    STOP DOING (Things not working):
    - ${stopItems || 'No items'}
    
    START DOING (New ideas/improvements):
    - ${startItems || 'No items'}
    
    Please provide:
    1. A concise overall summary of the team's feedback.
    2. The 3-5 main themes discovered.
    3. Sentiment analysis (Positive, Neutral, or Negative) with a short explanation.
    4. Suggested actionable items to improve the team's workflow.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          overallSummary: { type: Type.STRING },
          mainThemes: { 
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          sentiment: { 
            type: Type.STRING,
            description: "Must be one of: Positive, Neutral, Negative"
          },
          sentimentAnalysis: { type: Type.STRING },
          actionItems: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        },
        required: ["overallSummary", "mainThemes", "sentiment", "sentimentAnalysis", "actionItems"]
      }
    }
  });

  try {
    // Fix: Access response.text property safely
    const text = response.text?.trim() || '{}';
    return JSON.parse(text) as RetroSummary;
  } catch (e) {
    console.error("Failed to parse AI response", e);
    throw new Error("Could not parse retro summary.");
  }
};
