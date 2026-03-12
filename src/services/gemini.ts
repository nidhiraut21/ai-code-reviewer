import { GoogleGenAI, Type } from "@google/genai";
import { ReviewResult } from "../types";

export async function reviewCode(code: string, language: string): Promise<ReviewResult> {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });
  
  const prompt = `Review the following ${language} code for syntax errors, logical mistakes, bad coding practices, and suggestions for improvement.
  
  Code:
  ${code}
  
  Return the result in JSON format with the following structure:
  {
    "status": "error" | "success" | "suggestion",
    "message": "A summary message",
    "details": [
      {
        "type": "syntax" | "logic" | "practice" | "improvement",
        "description": "Description of the issue or suggestion",
        "line": number (optional),
        "suggestion": "Code suggestion if applicable"
      }
    ]
  }
  
  If there are no errors, set status to "success" and message to "✅ No errors found. Your code looks correct.".
  If there are only improvements/best practices, set status to "suggestion".
  If there are syntax or logical errors, set status to "error".`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            status: { type: Type.STRING },
            message: { type: Type.STRING },
            details: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING },
                  description: { type: Type.STRING },
                  line: { type: Type.NUMBER },
                  suggestion: { type: Type.STRING }
                },
                required: ["type", "description"]
              }
            }
          },
          required: ["status", "message", "details"]
        }
      }
    });

    if (!response.text) {
      throw new Error("Empty response from AI");
    }

    return JSON.parse(response.text);
  } catch (error) {
    console.error("AI Review Error Details:", error);
    return {
      status: 'error',
      message: "Failed to analyze code. Please try again.",
      details: [{ 
        type: 'logic', 
        description: error instanceof Error ? error.message : "AI service unavailable or returned invalid response." 
      }]
    };
  }
}
