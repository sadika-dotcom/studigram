'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { createBrowserClient } from '@supabase/ssr';
import {
  ReactFlow, MiniMap, Controls, Background, useNodesState, useEdgesState, addEdge, Connection, Edge, Node,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

export default function Dashboard() {
  const [user, setUser] = useState<any>(null);
  
  // Explicitly typing these fixes the TS errors
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  
  const [topic, setTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const router = useRouter();

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) router.push('/login');
      else setUser(session.user);
    };
    checkUser();
  }, [router, supabase.auth]);

  const onConnect = useCallback(
    (params: Connection | Edge) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  const generateRoadmap = async () => {
    if (!topic) return alert("Please enter a topic first!");
    setIsGenerating(true);

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic })
      });
      
      const result = await res.json();
      
      if (result.error) throw new Error(result.error);

      const newNodes = result.data.map((item: any, index: number) => ({
        id: item.id,
        position: { x: 250, y: index * 120 },
        data: { label: item.label }
      }));

      const newEdges = result.data
        .filter((item: any) => item.prerequisite)
        .map((item: any) => ({
          id: `e${item.prerequisite}-${item.id}`,
          source: item.prerequisite,
          target: item.id,
          animated: true
        }));

      setNodes(newNodes);
      setEdges(newEdges);
      
    } catch (err) {
      alert("AI Failed to generate roadmap. Try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  if (!user) return <div className="min-h-screen bg-gray-900 text-white flex justify-center items-center">Loading...</div>;

  return (
    <div className="h-screen w-screen flex flex-col bg-gray-900 text-white">
      <div className="flex justify-between items-center p-4 bg-gray-800 border-b border-gray-700 z-10">
        <div>
          <h1 className="text-xl font-bold">Studigram Studio</h1>
          <p className="text-xs text-gray-400">Logged in as {user.email}</p>
        </div>

        <div className="flex gap-2">
          <input 
            type="text" 
            placeholder="e.g. Data Structures" 
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="px-4 py-2 rounded text-black bg-white"
          />
          <button 
            onClick={generateRoadmap} 
            disabled={isGenerating}
            className="bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded text-sm font-bold disabled:opacity-50"
          >
            {isGenerating ? 'Generating...' : '✨ Generate AI Roadmap'}
          </button>
        </div>

        <button onClick={handleSignOut} className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded text-sm font-medium">
          Sign Out
        </button>
      </div>

      <div className="flex-1 h-full">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          fitView
        >
          <Controls />
          <MiniMap />
          <Background gap={12} size={1} />
        </ReactFlow>
      </div>
    </div>
  );
}