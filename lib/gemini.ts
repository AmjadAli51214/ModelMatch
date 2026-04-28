import { GoogleGenerativeAI } from "@google/generative-ai";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

if (!GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY environment variable is not set");
}

const client = new GoogleGenerativeAI(GEMINI_API_KEY);

/**
 * Analyzes an image using Gemini Vision API
 * @param imageBase64 - Base64 encoded image data
 * @param mimeType - MIME type of the image (e.g., "image/jpeg")
 * @param prompt - The prompt to send to Gemini
 * @returns The response from Gemini Vision
 */
export async function analyzeImageWithGemini(
  imageBase64: string,
  mimeType: string,
  prompt: string
): Promise<string> {
  try {
    const model = client.getGenerativeModel({ model: "gemini-2.5-flash" });

    const response = await model.generateContent([
      {
        inlineData: {
          data: imageBase64,
          mimeType: mimeType as
            | "image/jpeg"
            | "image/png"
            | "image/gif"
            | "image/webp",
        },
      },
      prompt,
    ]);

    const result = await response.response;
    return result.text();
  } catch (error) {
    console.error("Error analyzing image with Gemini:", error);
    throw new Error("Failed to analyze image");
  }
}

/**
 * Generates text using Gemini API
 * @param prompt - The prompt to send to Gemini
 * @returns The response from Gemini
 */
export async function generateTextWithGemini(prompt: string): Promise<string> {
  try {
    const model = client.getGenerativeModel({ model: "gemini-2.5-flash" });

    const response = await model.generateContent(prompt);

    const result = await response.response;
    return result.text();
  } catch (error) {
    console.error("Error generating text with Gemini:", error);
    throw new Error("Failed to generate text");
  }
}
