import { GoogleGenerativeAI } from '@google/generative-ai';
import fs from 'fs';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

(async () => {
  if (!process.env.GEMINI_API_KEY) {
    console.error('No GEMINI_API_KEY set in .env.local');
    process.exit(1);
  }

  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-pro' });

  const imageBuffer = fs.readFileSync('slide_preview.png');
  const imagePart = {
    inlineData: {
      data: imageBuffer.toString('base64'),
      mimeType: 'image/png',
    },
  };

  const prompt = `Analyze this screenshot. Does this look like a Google login screen, an error page, or a Google Slides presentation? If it is a presentation, describe the main image on the slide, particularly any calendar icon you see.`;

  try {
    const result = await model.generateContent([prompt, imagePart]);
    console.log(result.response.text());
  } catch (err) {
    console.error(err);
  }
})();