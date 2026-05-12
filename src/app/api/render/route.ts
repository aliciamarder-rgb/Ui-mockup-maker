import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { NextRequest, NextResponse } from "next/server";
import path from "path";
import fs from "fs";
import os from "os";

interface ChatMessage {
  id: string;
  text?: string;
  sender: 'sent' | 'received';
  type?: string;
}

interface RenderRequestBody {
  messages: ChatMessage[];
  theme: {
    backgroundColor: string;
    sentBubbleColor: string;
    receivedBubbleColor: string;
    textColorSent: string;
    textColorReceived: string;
    contactName: string;
  };
  deviceType: string;
  templateType: string;
  format?: 'mp4' | 'gif';
  geminiMode?: string;
  backgroundImage?: string | null;
}

export async function POST(req: NextRequest) {
  try {
    const body: RenderRequestBody = await req.json();
    const { 
      messages, 
      theme, 
      deviceType, 
      templateType, 
      format = 'mp4',
      geminiMode = 'none',
      backgroundImage = null
    } = body;

    // 1. Point to the Root component
    const entry = path.resolve("src/remotion/index.ts");
    
    const compositionId = templateType === 'gemini-directions' ? "PillsAnimation" : "MockupAnimation";

    // 2. Bundle the project
    const bundleLocation = await bundle({
        entryPoint: entry,
    });

    // 3. Select the composition
    const inputProps = {
      messages,
      theme,
      deviceType,
      templateType,
      geminiMode,
      backgroundImage
    };

    const composition = await selectComposition({
      serveUrl: bundleLocation,
      id: compositionId,
      inputProps,
    });

    // 4. Render the video
    const tmpDir = os.tmpdir();
    const outputLocation = path.join(tmpDir, `render-${Date.now()}.${format}`);
    
    await renderMedia({
      composition,
      serveUrl: bundleLocation,
      outputLocation,
      inputProps,
      codec: format === 'gif' ? 'gif' : 'h264',
    });

    // 5. Read the file and send it
    const fileBuffer = fs.readFileSync(outputLocation);
    
    // Cleanup
    fs.unlinkSync(outputLocation);

    return new NextResponse(fileBuffer, {
      headers: {
        "Content-Type": format === 'gif' ? "image/gif" : "video/mp4",
        "Content-Disposition": `attachment; filename="mockup.${format}"`,
      },
    });

  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Failed to render video";
    console.error("Render error:", error);
    return NextResponse.json({ 
        success: false, 
        error: errorMessage
    }, { status: 500 });
  }
}
