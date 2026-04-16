import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize the Gemini API client
// Ensure GEMINI_API_KEY is set in your environment variables (.env.local)
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function analyzeScreenshot(imageBase64: string, prompt: string) {
  try {
    // 1. Choose the Gemini 3.1 Pro model for vision tasks
    const model = genAI.getGenerativeModel({ model: "gemini-3.1-pro-preview" });

    // 2. Prepare the image payload
    // Safely extract the mime type and the raw base64 data regardless of formatting
    const mimeTypeMatch = imageBase64.match(/^data:([^;]+);/);
    const mimeType = mimeTypeMatch ? mimeTypeMatch[1] : "image/jpeg";
    
    // Strip everything before and including the first comma to get the raw base64 string
    const commaIndex = imageBase64.indexOf(',');
    const base64Data = commaIndex !== -1 ? imageBase64.substring(commaIndex + 1) : imageBase64;
    
    const imagePart = {
      inlineData: {
        data: base64Data,
        mimeType: mimeType
      }
    };

    // 3. System instruction for strict JSON formatting and exact pixel analysis
    const systemPrompt = `
      You are an expert UI/UX developer and spatial analyst for Google Android. 
      Analyze the provided screenshot and extract precise details to recreate it pixel-for-pixel.
      
      CRITICAL: You must provide spatial coordinates (bounding boxes) for the chat interface elements. 
      Coordinates should be in the format [ymin, xmin, ymax, xmax] where each value is 0-1000 representing the percentage of the image height/width.
      
      Specifically identify:
      1. "chatWindowBox": The bounding box for the entire scrollable message area.
      2. "inputBarBox": The bounding box for the text input area at the bottom.
      
      The core features to detect are:
      - "Magic Cue" (proactive suggestions)
      - "Automations" (background tasks)
      - "GenUX / Custom Widgets" (dynamic widgets)
      - "Superfill" (form filling)
      - "Remember This" (screenshot alerts)
      
      Provide the output in valid JSON format with the following structure:
      {
        "backgroundColor": "hex",
        "sentBubbleColor": "hex",
        "receivedBubbleColor": "hex",
        "textColorSent": "hex",
        "textColorReceived": "hex",
        "contactName": "string",
        "detectedFeature": "The primary Android NEXT feature detected",
        "layout": {
          "chatWindowBox": [ymin, xmin, ymax, xmax],
          "inputBarBox": [ymin, xmin, ymax, xmax]
        },
        "headerBottomPercent": "The exact Y percentage (0-100) where the top header/status bar ends and the chat background begins",
        "footerTopPercent": "The exact Y percentage (0-100) where the chat background ends and the input bar/keyboard area begins",
        "extractedText": [
          {"sender": "sent"|"received", "text": "...", "box": [ymin, xmin, ymax, xmax]}
        ]
        }
        User Request: ${prompt}    `;

    // 4. Generate the response
    const result = await model.generateContent([systemPrompt, imagePart]);
    const response = await result.response;
    const text = response.text();
    
    // Attempt to parse the JSON
    const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/) || text.match(/{[\s\S]*}/);
    if (jsonMatch) {
        return JSON.parse(jsonMatch[0].replace(/```json\n|```/g, ''));
    }
    
    return JSON.parse(text);

  } catch (error) {
    console.error("Gemini API Error:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to analyze image with Gemini API: ${errorMessage}`);
  }
}
