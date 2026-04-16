# UI Mockup Maker - Context & Guidelines

## Project Overview
**UI Mockup Maker** is a full-stack Next.js web application designed to convert static mobile screenshots into high-fidelity, product-correct MP4 animations based on natural language "Motion Prompts" and real-time viral internet trends. 

**Core Technologies:**
- **Frontend:** Next.js (App Router), React 19, Tailwind CSS (v4), Framer Motion
- **AI & Vision:** Google Generative AI (`@google/generative-ai`) using `gemini-3.1-pro-preview` (the latest Gemini 3.1 model) for UI element extraction and context evaluation.
- **Video Rendering:** Remotion
- **Icons & Utils:** Lucide React, clsx, tailwind-merge

**Architecture:**
- The frontend features an interactive builder dashboard (`src/app/page.tsx`) with dynamic device toggling.
- The `PhoneFrame.tsx` component is modular to accurately render exact Pixel (Material You) and Samsung (One UI) hardware frames, fonts, and status bars.
- Integrates a "Trend Scraper" module that cross-references uploaded screenshots with Gen Z internet culture (Reddit/TikTok) to auto-fill authentic text conversations showcasing Google marketing features.

## Building and Running
The project uses `npm` for dependency management.

- **Start Development Server:** `npm run dev` (Runs on localhost:3000)
- **Build for Production:** `npm run build`
- **Start Production Server:** `npm run start`
- **Run Linter:** `npm run lint`

**Environment Variables Required (`.env.local`):**
- `GEMINI_API_KEY`: Required for the Vision API to extract UI components and generate Gen Z viral context.
- `APIFY_TOKEN`: (Optional/Future) For live scraping of Reddit/TikTok trends.

## Development Conventions & Strategic Mandates

### Core Philosophy: Android-First & Android NEXT
- **Design Language:** All UI components, animations, and layouts must prioritize Android patterns (Material You / One UI). iOS-specific patterns (Dynamic Island, SF fonts) are strictly prohibited unless requested.
- **Android NEXT Focus:** The tool is heavily tailored for Google marketing. It specifically detects and generates content for Android NEXT features such as:
  - *Magic Cue* (proactive suggestions in text messages)
  - *Automations* (background tasks triggered by context)
  - *GenUX / Custom Widgets* (dynamic widgets)
  - *Superfill* (auto-populating forms)
  - *Remember This* (proactive screenshot alerts)

### Product Correctness: Hardware & OS
- **Dynamic Accuracy (Evergreen Rule):** You must always scrape the internet to verify the absolute latest, most current model UI for the selected device (e.g., latest Google Pixel Pro or Samsung Galaxy Ultra) and use that as the baseline.
- **User Precedence:** If the user uploads a specific screenshot or UI reference, that uploaded UI **always takes precedence** and becomes the default, even if it is an older version.
- **Visual Accuracy Details:**
    - Use exact status bar icons (Battery, WiFi, Signal) for each brand.
    - Match the precise corner radii (rounding) of physical screens.
    - Use brand-correct fonts: `Product Sans` for Pixel and `SamsungOne` for Samsung.
    - Implement correct gesture navigation bars (Pixel is longer/thinner; Samsung is shorter/wider).

### Motion & Animation Constraints
- Animations must feel native to the specific Android OS being previewed (e.g., Material You's bouncy, organic feel vs. One UI's smooth, focused transitions).
- Goal is high-fidelity, "Screen Studio" quality animations ready for marketing export.
