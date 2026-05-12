import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { fileKey, nodeId } = await request.json();

    if (!fileKey) {
      return NextResponse.json({ error: 'Figma File Key is required' }, { status: 400 });
    }

    const token = process.env.FIGMA_ACCESS_TOKEN;
    if (!token) {
      return NextResponse.json({ error: 'FIGMA_ACCESS_TOKEN is not configured in .env.local' }, { status: 500 });
    }

    const url = nodeId 
      ? `https://api.figma.com/v1/files/${fileKey}/nodes?ids=${nodeId}`
      : `https://api.figma.com/v1/files/${fileKey}`;

    const response = await fetch(url, {
      headers: {
        'X-Figma-Token': token,
      },
    });

    if (!response.ok) {
      let errorData;
      try {
        errorData = await response.json();
      } catch (e) {
        errorData = { message: 'Could not parse Figma error JSON' };
      }
      console.error("Figma API Non-OK Response:", response.status, errorData);
      return NextResponse.json({ error: errorData.err || errorData.message || 'Failed to fetch from Figma', figmaStatus: response.status }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json({ success: true, data });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Internal server error';
    console.error('Figma API Route Error:', error);
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
