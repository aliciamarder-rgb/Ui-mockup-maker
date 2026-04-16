# UI Mockup Maker

A full-stack Next.js application that converts static mobile screenshots into high-fidelity MP4 animations based on natural language "Motion Prompts."

## Architecture

*   **Frontend:** Next.js (App Router), Tailwind CSS, Framer Motion
*   **Vision Intelligence:** Gemini 1.5 Pro Vision API
*   **Animation Engine:** Remotion

## Getting Started

1.  Clone the repository and install dependencies:
    ```bash
    npm install
    ```

2.  Add your API Keys:
    Create a `.env.local` file in the root of the project and add your Gemini API key:
    ```
    GEMINI_API_KEY=your_gemini_api_key_here
    ```
    *(If you're using Remotion Lambda for AWS cloud rendering, add your AWS keys as well)*

3.  Run the development server:
    ```bash
    npm run dev
    ```

4.  Open [http://localhost:3000](http://localhost:3000) in your browser.

## Deployment

This application is ready to be deployed on Vercel or Google Cloud Run.

### Deploying to Vercel
1. Push your code to a GitHub repository.
2. Go to the [Vercel Dashboard](https://vercel.com/) and click "Add New" -> "Project".
3. Import your GitHub repository.
4. **Crucial:** In the Environment Variables section, add your `GEMINI_API_KEY`.
5. Click "Deploy". Your app will be live with a `.vercel.app` URL in under 2 minutes.

### Pixel-Perfect Tips
*   Ensure your prompt specifies pixel radii, exact fonts (like San Francisco or Inter), and exact hex codes for an authentic iOS/Android feel.
