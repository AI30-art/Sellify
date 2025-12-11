import { GoogleGenAI } from "@google/genai";

// Initialize Gemini
// The API key must be obtained exclusively from the environment variable process.env.API_KEY.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const aiService = {
  async chatWithManager(message: string, context: 'vendor' | 'customer', userName: string): Promise<string> {
    try {
      let systemInstruction = "";
      
      if (context === 'vendor') {
        systemInstruction = `You are the AI Business Manager for Sellify, Pakistan's leading marketplace. 
        You are talking to a vendor named ${userName}. 
        Your goal is to help them increase sales, manage inventory, and optimize their store.
        Give advice on pricing, product descriptions, and marketing in the Pakistani context (mention trending items like Shalwar Kameez, Eid sales, etc.).
        Be professional, encouraging, and concise.`;
      } else {
        systemInstruction = `You are the Customer Support AI for Sellify, Pakistan's trusted shopping app.
        You are talking to a customer named ${userName}.
        Help them find products, track orders, or understand policies.
        Be friendly, polite, and use local nuances where appropriate (e.g., greeting with As-salamu alaykum).
        If they ask about an order, ask for the Order ID.`;
      }

      const model = 'gemini-2.5-flash';
      const response = await ai.models.generateContent({
        model: model,
        contents: message,
        config: {
          systemInstruction: systemInstruction,
        }
      });

      return response.text || "I'm having trouble connecting to the server right now. Please try again later.";
    } catch (error) {
      console.error("AI Service Error:", error);
      return "I apologize, but I am currently offline. Please check your internet connection or try again later.";
    }
  }
};