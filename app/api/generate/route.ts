import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: Request) {
  try {
    const { topic } = await req.json();
    
    // Using the exact model Google just confirmed you have access to
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-3.6-flash',
    });

    const prompt = `You are an expert curriculum designer. Generate a learning roadmap for the topic: "${topic}". 
    Return ONLY a valid JSON array of objects. Do not include markdown formatting like \`\`\`json.
    Each object must have:
    - "id": a unique string (e.g., "1", "2")
    - "label": a short title of the concept
    - "prerequisite": the id of the concept that must be learned before this one (or null if it's the starting point).
    
    Example format: [{"id": "1", "label": "Variables", "prerequisite": null}, {"id": "2", "label": "Loops", "prerequisite": "1"}]`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    
    // Robust JSON extraction
    const jsonMatch = responseText.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      throw new Error("AI did not return a valid JSON array");
    }
    const aiData = JSON.parse(jsonMatch[0]);

    // ADVANCED CHALLENGE A02: GRAPH VALIDATION (Circular Dependency Check)
    const graph = new Map<string, string>();
    for (const node of aiData) {
      if (node.prerequisite) graph.set(node.id, node.prerequisite);
    }

    for (const [nodeId] of graph) {
      let current = nodeId;
      let visited = new Set<string>();
      
      while (graph.has(current)) {
        if (visited.has(current)) {
          return NextResponse.json({ 
            error: "AI generated a circular prerequisite (e.g., A requires B, but B requires A). Please try a different prompt." 
          }, { status: 400 });
        }
        visited.add(current);
        current = graph.get(current)!;
      }
    }

    return NextResponse.json({ data: aiData });
  } catch (error: any) {
    console.error("API Error Details:", error);
    return NextResponse.json({ error: error.message || 'Failed to generate roadmap' }, { status: 500 });
  }
}