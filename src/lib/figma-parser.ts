export interface ParsedElement {
  id: string;
  type: string;
  text?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color?: string;
  fontSize?: number;
  fontFamily?: string;
}

export function parseFigmaFile(figmaData: any): ParsedElement[] {
  const elements: ParsedElement[] = [];

  // Helper to traverse the tree
  function traverse(node: any) {
    if (!node) return;

    if (node.type === 'TEXT') {
      elements.push({
        id: node.id,
        type: 'TEXT',
        text: node.characters,
        x: node.absoluteBoundingBox?.x || 0,
        y: node.absoluteBoundingBox?.y || 0,
        width: node.absoluteBoundingBox?.width || 0,
        height: node.absoluteBoundingBox?.height || 0,
        color: node.fills?.[0]?.color ? rgbToHex(node.fills[0].color) : '#000000',
        fontSize: node.style?.fontSize,
        fontFamily: node.style?.fontFamily,
      });
    }

    if (node.children) {
      node.children.forEach((child: any) => traverse(child));
    }
  }

  if (figmaData && figmaData.document) {
    traverse(figmaData.document);
  }
  
  return elements;
}

function rgbToHex(color: { r: number, g: number, b: number }) {
  const r = Math.round(color.r * 255).toString(16).padStart(2, '0');
  const g = Math.round(color.g * 255).toString(16).padStart(2, '0');
  const b = Math.round(color.b * 255).toString(16).padStart(2, '0');
  return `#${r}${g}${b}`;
}
