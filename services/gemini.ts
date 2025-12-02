import { GoogleGenAI, Type } from "@google/genai";
import { Certificate } from "../types";

// In a real app, this would be a database call. 
// We use Gemini here to "simulate" a database by generating consistent data for a given ID,
// or retrieving "real" data if it matches our hardcoded demo IDs.

const DEMO_DB: Record<string, Certificate> = {
  "CERT-8821-XJY": {
    id: "CERT-8821-XJY",
    recipientName: "Alex Chen",
    role: "Frontend Engineering Intern",
    issueDate: "2024-08-30",
    duration: "June 2024 - August 2024",
    status: "active",
    issuer: {
      name: "Sarah Connors",
      title: "CTO",
      organization: "ApplyBee AI"
    },
    skills: ["React", "TypeScript", "UI/UX Design", "Gemini API"],
    description: "Successfully completed a 12-week intensive internship focusing on modern web application development and AI integration."
  }
};

export const verifyCertificateId = async (id: string): Promise<Certificate | null> => {
  // 1. Check local "database" first
  if (DEMO_DB[id]) {
    return DEMO_DB[id];
  }

  // 2. If not found, use Gemini to "Simulate" a valid record if the ID looks like a valid UUID format
  // This allows the demo to work with ANY input that looks "official", providing a robust demo experience.
  // We act as if the backend found the record.
  
  // Simple check to ensure we don't generate data for obvious garbage
  if (id.length < 8) {
    return null;
  }

  try {
    const apiKey = process.env.API_KEY;
    if (!apiKey) throw new Error("API Key missing");
    
    const ai = new GoogleGenAI({ apiKey });
    
    // We ask Gemini to deterministicially generate a record based on the ID.
    // In a real app, this would strictly be a DB lookup.
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate a JSON object representing a verified internship certificate for ID: "${id}". 
      The organization is "ApplyBee AI". 
      Create a realistic intern name, role (Software Engineer, Data Scientist, Product Manager), and dates (Summer 2024).
      The status should be "active".
      
      Output JSON only matching this schema:
      {
        "id": "${id}",
        "recipientName": "string",
        "role": "string",
        "issueDate": "YYYY-MM-DD",
        "duration": "string",
        "status": "active",
        "issuer": { "name": "Sarah Connors", "title": "CTO", "organization": "ApplyBee AI" },
        "skills": ["string", "string"],
        "description": "string"
      }`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            recipientName: { type: Type.STRING },
            role: { type: Type.STRING },
            issueDate: { type: Type.STRING },
            duration: { type: Type.STRING },
            status: { type: Type.STRING, enum: ["active", "revoked"] },
            issuer: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                title: { type: Type.STRING },
                organization: { type: Type.STRING }
              }
            },
            skills: { type: Type.ARRAY, items: { type: Type.STRING } },
            description: { type: Type.STRING }
          }
        }
      }
    });

    const text = response.text;
    if (!text) return null;
    
    const data = JSON.parse(text) as Certificate;
    return data;

  } catch (error) {
    console.error("Verification simulation failed:", error);
    return null;
  }
};

export const generateNewCertificateId = async (): Promise<string> => {
    // Generate a secure-looking ID
    const array = new Uint32Array(1);
    window.crypto.getRandomValues(array);
    const id = `CERT-${new Date().getFullYear()}-${array[0].toString(16).toUpperCase().slice(0, 6)}`;
    return id;
}