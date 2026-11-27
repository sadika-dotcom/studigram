'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { createBrowserClient } from '@supabase/ssr';
import {
  ReactFlow, Controls, useNodesState, useEdgesState,
  addEdge, Connection, Edge, Node, Handle, Position,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import dagre from '@dagrejs/dagre';

const nodeWidth = 200;
const nodeHeight = 80;

const getLayoutedElements = (nodes: Node[], edges: Edge[], direction = 'TB') => {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));
  dagreGraph.setGraph({ rankdir: direction, nodesep: 150, ranksep: 100 });

  nodes.forEach((node) => dagreGraph.setNode(node.id, { width: nodeWidth, height: nodeHeight }));
  edges.forEach((edge) => dagreGraph.setEdge(edge.source, edge.target));

  dagre.layout(dagreGraph);
  const layoutedNodes = nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    return {
      ...node,
      position: { x: nodeWithPosition.x - nodeWidth / 2, y: nodeWithPosition.y - nodeHeight / 2 },
    };
  });
  return { nodes: layoutedNodes, edges };
};

const CustomNode = ({ data }: any) => (
  <div className="relative bg-[#F4F4F4] border-[3px] border-black shadow-[4px_4px_0px_#000] min-w-[180px] text-center">
    <div className="bg-[#E8B5CD] border-b-[3px] border-black px-2 py-1 flex items-center justify-between">
      <p className="text-xs font-bold text-black font-mono">{data.label}.exe</p>
    </div>
    <div className="p-3 bg-white">
      <p className="text-sm font-mono text-black">{data.label}</p>
    </div>
    <Handle type="target" position={Position.Top} className="w-3 h-3 bg-black !border-0 !rounded-none" />
    <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-black !border-0 !rounded-none" />
  </div>
);

const nodeTypes = { custom: CustomNode };

export default function Dashboard() {
  const [user, setUser] = useState<any>(null);
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [topic, setTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  
  const [selectedNode, setSelectedNode] = useState<any>(null);
  const [isLoadingQuiz, setIsLoadingQuiz] = useState(false);
  
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [showScore, setShowScore] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);

  const [videos, setVideos] = useState<any[]>([]);
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);
  const [isLoadingVideo, setIsLoadingVideo] = useState(false);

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
    (params: Connection | Edge) => setEdges((eds) => addEdge({ ...params, animated: false, style: { stroke: '#000', strokeWidth: 3 } } as Edge, eds)),
    [setEdges]
  );

  const onNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    setSelectedNode(node);
    setQuizzes([]);
    setCurrentQuestionIndex(0);
    setScore(0);
    setShowScore(false);
    setSelectedAnswer(null);
    setIsAnswered(false);
    setVideos([]); 
    setActiveVideoId(null);
  }, []);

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

      const newNodes: Node[] = result.data.map((item: any) => ({
        id: item.id, type: 'custom', position: { x: 0, y: 0 }, data: { label: item.label }
      }));
      const newEdges: Edge[] = result.data
        .filter((item: any) => item.prerequisite)
        .map((item: any) => ({
          id: `e${item.prerequisite}-${item.id}`, source: item.prerequisite, target: item.id,
          type: 'step', style: { stroke: '#000', strokeWidth: 3 }
        }));

      const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(newNodes, newEdges);
      setNodes(layoutedNodes);
      setEdges(layoutedEdges);
    } catch (err) {
      alert("AI Failed to generate roadmap. Try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const startQuiz = async () => {
    if (!selectedNode) return;
    setIsLoadingQuiz(true);
    try {
      const res = await fetch('/api/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nodeTitle: selectedNode.data.label })
      });
      const result = await res.json();
      setQuizzes(result.questions);
      setCurrentQuestionIndex(0); 
      setScore(0); 
      setShowScore(false);
    } catch (err) {
      alert("Could not load quiz.");
    } finally {
      setIsLoadingQuiz(false);
    }
  };

  const handleAnswerClick = (option: string) => {
    if (isAnswered) return;
    setSelectedAnswer(option);
    setIsAnswered(true);
    if (option === quizzes[currentQuestionIndex].answer) {
      setScore(prev => prev + 1); 
    }
  };

  const nextQuestion = () => {
    if (currentQuestionIndex + 1 < quizzes.length) {
      setCurrentQuestionIndex(prev => prev + 1); 
      setSelectedAnswer(null); 
      setIsAnswered(false); 
    } else {
      setShowScore(true);
    }
  };

  const fetchYouTubeVideos = async () => {
    if (!selectedNode) return;
    setIsLoadingVideo(true);
    setVideos([]);
    setActiveVideoId(null);
    try {
      const res = await fetch('/api/youtube', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: selectedNode.data.label })
      });
      const result = await res.json();
      if (result.error) throw new Error(result.error);
      setVideos(result.videos);
    } catch (err) {
      alert("Could not find videos.");
    } finally {
      setIsLoadingVideo(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  if (!user) return (
    <div className="min-h-screen bg-[#F5F1E9] flex items-center justify-start gap-4 px-8 font-mono text-black font-bold text-xl">
      <img src="/loading.jpg" alt="loading" className="w-12 h-12 animate-pulse object-contain" />
      <span>Loading...</span>
    </div>
  );

  return (
    <div className="h-screen w-screen flex flex-col bg-[#F5F1E9] text-black font-sans overflow-hidden relative">
      <div className="flex justify-between items-center px-4 py-3 bg-[#F4F4F4] border-b-[3px] border-black z-30 shadow-sm shrink-0">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 border-[3px] border-black bg-[#FFF9C4] px-3 py-1 shadow-[2px_2px_0px_#000]">
            <span className="font-bold font-mono text-sm tracking-tighter">STUDIGRAM OS</span>
          </div>
          <span className="text-xs font-mono text-gray-600 hidden md:block">User: {user.email}</span>
        </div>
        <div className="flex gap-2 items-center">
          <input type="text" placeholder="Enter topic..." value={topic} onChange={(e) => setTopic(e.target.value)} className="px-3 py-1.5 border-[3px] border-black bg-white font-mono text-sm w-64 focus:outline-none focus:bg-[#FFF9C4]" />
          <button onClick={generateRoadmap} disabled={isGenerating} className="bg-[#A8E6CF] border-[3px] border-black shadow-[2px_2px_0px_#000] px-4 py-1.5 font-bold font-mono text-sm hover:bg-green-300 active:translate-y-[2px] active:shadow-none transition-all disabled:opacity-50">
            {isGenerating ? 'PRINTING...' : 'GENERATE.EXE'}
          </button>
        </div>
        <button onClick={handleSignOut} className="border-[3px] border-black shadow-[2px_2px_0px_#000] bg-[#FFD1D1] px-4 py-1.5 text-xs font-bold font-mono hover:bg-red-300 active:translate-y-[2px] active:shadow-none transition-all">LOG OUT</button>
      </div>

      <div className="flex-1 w-full relative">
        <style>{`.react-flow__pane { background-color: #F5F1E9 !important; background-image: linear-gradient(to right, #E2DFD5 1px, transparent 1px), linear-gradient(to bottom, #E2DFD5 1px, transparent 1px) !important; background-size: 40px 40px !important; }`}</style>
        <ReactFlow nodes={nodes} edges={edges} onNodesChange={onNodesChange} onEdgesChange={onEdgesChange} onConnect={onConnect} onNodeClick={onNodeClick} nodeTypes={nodeTypes} fitView className="w-full h-full" style={{ paddingBottom: '150px', paddingRight: '350px' }}>
          <Controls className="bg-white border-[3px] border-black fill-black shadow-[4px_4px_0px_#000]" />
        </ReactFlow>

        {/* EMPTY STATE FOR WHEN NO ROADMAP IS GENERATED */}
        {nodes.length === 0 && !isGenerating && (
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-10">
            <div className="bg-white/40 backdrop-blur-md border-[3px] border-black shadow-[6px_6px_0px_#000] p-8 rounded-[2rem] max-w-lg text-center pointer-events-auto">
              <h2 className="text-3xl font-bold font-mono text-black mb-3">
                What do you want to <span className="bg-gradient-to-r from-pink-400 to-purple-500 bg-clip-text text-transparent">learn</span> today?
              </h2>
              <p className="text-sm font-mono text-gray-700 leading-relaxed">
                Type a subject in the top bar and hit <strong className="text-black">GENERATE.EXE</strong> to build your personalized visual learning roadmap.
              </p>
            </div>
          </div>
        )}

        {isGenerating && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#F5F1E9]/50 backdrop-blur-sm pointer-events-none">
            <img src="/loading.jpg" alt="generating" className="w-64 h-64 animate-pulse object-contain drop-shadow-[8px_8px_0px_#000]" />
          </div>
        )}
      </div>
      <div className="absolute bottom-4 right-4 z-20 pointer-events-none"><img src="/computer.png" alt="Computer" className="w-[320px] object-contain opacity-90" /></div>

      {/* NODE MODAL */}
      {selectedNode && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50" onClick={() => setSelectedNode(null)}>
          <div className="bg-[#F4F4F4] border-[4px] border-black shadow-[8px_8px_0px_#000] w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center border-b-4 border-black pb-2 mb-4 sticky top-0 bg-[#F4F4F4] z-10">
              <h2 className="font-bold font-mono text-lg text-black">{selectedNode.data.label}.txt</h2>
              <button onClick={() => setSelectedNode(null)} className="bg-[#FFD1D1] border-2 border-black px-2 py-0.5 font-bold font-mono text-black hover:bg-red-300">X</button>
            </div>

            <div className="mb-4">
              {activeVideoId ? (
                <div>
                  <iframe width="100%" height="315" src={`https://www.youtube.com/embed/${activeVideoId}?autoplay=1`} frameBorder="0" allowFullScreen allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"></iframe>
                  <button onClick={() => setActiveVideoId(null)} className="mt-2 text-sm font-mono text-blue-600 hover:underline">← Back to video list</button>
                </div>
              ) : videos.length > 0 ? (
                <div className="bg-white border-2 border-black p-4">
                  <h3 className="font-bold font-mono mb-3">Select a Tutorial:</h3>
                  <div className="grid grid-cols-1 gap-3">
                    {videos.map((vid, idx) => (
                      <button key={idx} onClick={() => setActiveVideoId(vid.id)} className="flex gap-3 text-left p-2 bg-[#F4F4F4] border-2 border-black hover:bg-[#FFF9C4] transition-colors items-center">
                        <div className="w-24 h-16 flex items-center justify-center border-2 border-black bg-white">
                          <img src={vid.thumbnail} alt={vid.title} className="w-full h-full object-cover" />
                        </div>
                        <div>
                          <p className="font-bold text-sm line-clamp-2">{vid.title}</p>
                          <p className="text-xs text-gray-600 mt-1">{vid.channel}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <button onClick={fetchYouTubeVideos} disabled={isLoadingVideo} className="w-full bg-[#FFD1D1] border-2 border-black shadow-[2px_2px_0px_#000] text-black py-2 font-bold font-mono hover:bg-red-300 flex items-center justify-center gap-2">
                  {isLoadingVideo && <img src="/loading.jpg" className="w-5 h-5 animate-pulse" alt="loading" />}
                  {isLoadingVideo ? 'SEARCHING...' : '▶ FIND TUTORIALS'}
                </button>
              )}
            </div>

            {quizzes.length === 0 && !isLoadingQuiz && (
              <button onClick={startQuiz} className="w-full bg-[#FFF9C4] border-2 border-black shadow-[2px_2px_0px_#000] text-black py-2 font-bold font-mono hover:bg-yellow-200">
                START 10-QUESTION QUIZ
              </button>
            )}

            {isLoadingQuiz && (
              <div className="w-full bg-white border-2 border-black p-4 flex justify-center items-center gap-2 font-mono font-bold">
                <img src="/loading.jpg" className="w-5 h-5 animate-pulse" alt="loading" />
                GENERATING ACADEMIC QUIZ...
              </div>
            )}

            {quizzes.length > 0 && !showScore && (
              <div className="bg-white border-2 border-black p-4 mt-4">
                <div className="flex justify-between items-center mb-4">
                  <span className="font-bold font-mono text-sm text-gray-500">Question {currentQuestionIndex + 1} of {quizzes.length}</span>
                  <span className="font-bold font-mono text-sm text-gray-500">Score: {score}</span>
                </div>
                <p className="font-bold font-mono mb-4 text-black">{quizzes[currentQuestionIndex].question}</p>
                
                {quizzes[currentQuestionIndex].options.map((opt: string) => {
                  let btnClass = "w-full text-left px-3 py-2 mb-2 border-2 border-black font-mono text-sm ";
                  if (!isAnswered) {
                    btnClass += "bg-[#F4F4F4] hover:bg-[#FFF9C4] text-black cursor-pointer";
                  } else if (opt === quizzes[currentQuestionIndex].answer) {
                    btnClass += "bg-[#A8E6CF] text-black border-green-600"; 
                  } else if (opt === selectedAnswer && opt !== quizzes[currentQuestionIndex].answer) {
                    btnClass += "bg-[#FFD1D1] text-black border-red-600"; 
                  } else {
                    btnClass += "bg-gray-200 text-gray-500 border-gray-400 opacity-50"; 
                  }
                  return (
                    <button key={opt} onClick={() => handleAnswerClick(opt)} disabled={isAnswered} className={btnClass}>
                      {opt}
                    </button>
                  );
                })}
                
                {isAnswered && (
                  <div className="mt-4 p-4 border-2 border-[#8b5a2b] bg-[#fffbf0] relative rounded-sm shadow-[4px_4px_0px_#8b5a2b]">
                    <div className="absolute -top-3 left-4 bg-[#fffbf0] px-2 text-xs font-bold text-[#8b5a2b] font-serif uppercase tracking-widest">Explanation</div>
                    <p className="font-serif text-[#333] text-md leading-relaxed italic">
                      {quizzes[currentQuestionIndex].explanation}
                    </p>
                    <button onClick={nextQuestion} className="mt-4 w-full bg-[#E8B5CD] border-2 border-black shadow-[2px_2px_0px_#000] text-black py-2 font-bold font-mono hover:bg-pink-300">
                      {currentQuestionIndex + 1 === quizzes.length ? 'FINISH QUIZ' : 'NEXT QUESTION →'}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* FINAL SCORE NOTEBOOK POPUP */}
      {showScore && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex justify-center items-center z-[60]" onClick={() => setShowScore(false)}>
          <div className="relative w-[700px] h-[500px]" onClick={e => e.stopPropagation()}>
            <img src="/answer.png" alt="Notebook" className="absolute inset-0 w-full h-full object-fill pointer-events-none" />
            <div className="absolute inset-0 flex flex-col px-24 py-20">
              <h2 className={`font-serif text-4xl font-semibold mb-6 tracking-wide text-center ${score >= 7 ? 'text-[#2d6a4f]' : 'text-[#6b4c3a]'}`}>
                {score >= 7 ? 'Excellent.' : score >= 5 ? 'Good Job.' : 'Keep Studying.'}
              </h2>
              <div className="font-serif text-[#333] text-xl leading-relaxed text-center mt-4 flex flex-col items-center">
                <p className="mb-4">You scored</p>
                <div className="text-5xl font-bold mb-4">{score} / 10</div>
                <p className="text-sm italic">Keep going to master {selectedNode?.data.label}!</p>
              </div>
              <button onClick={() => setShowScore(false)} className="mt-auto self-center px-6 py-2 border border-[#555] rounded-sm font-serif italic text-[#555] hover:bg-[#eee] transition-colors">
                close page
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}