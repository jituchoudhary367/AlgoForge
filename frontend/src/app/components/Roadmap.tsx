import React, { useEffect, useState, useMemo, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { roadmapApi } from '../../api/roadmap.api';
import toast from 'react-hot-toast';

const CATEGORIES = [
  { slug: 'classic-ml', title: 'Classic ML' },
  { slug: 'unsupervised', title: 'Unsupervised' },
  { slug: 'deep-learning', title: 'Deep Learning' },
  { slug: 'nlp', title: 'NLP' },
  { slug: 'rl', title: 'RL' }
];

export function Roadmap() {
  const [activeTab, setActiveTab] = useState(CATEGORIES[0].slug);
  const [isEditMode, setIsEditMode] = useState(false);
  
  // Drag and Drop States
  const [activeNodeParams, setActiveNodeParams] = useState<{ id?: string, x: number, y: number, isEdit: boolean } | null>(null);
  const [nodeTitle, setNodeTitle] = useState('');
  const [nodeLevel, setNodeLevel] = useState('beginner');

  const [draggedNode, setDraggedNode] = useState<{ id: string, initialX: number, initialY: number, startX: number, startY: number } | null>(null);
  const [draggedEdgeStart, setDraggedEdgeStart] = useState<string | null>(null);
  
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const navigate = useNavigate();
  const user = useAuthStore(state => state.user);
  const isAdmin = user?.role === 'admin';
  const queryClient = useQueryClient();

  // Queries
  const { data: roadmapData, isLoading } = useQuery({
    queryKey: ['roadmap', activeTab],
    queryFn: async () => {
      const res = await roadmapApi.getCategory(activeTab);
      return res.data;
    }
  });

  const { data: progressData } = useQuery({
    queryKey: ['roadmap-progress'],
    queryFn: async () => {
      const res = await roadmapApi.getUserProgress();
      return res.data;
    },
    enabled: !!user
  });

  // Local optimistic data for dragging
  const [localNodes, setLocalNodes] = useState<any[]>([]);
  useEffect(() => {
    if (roadmapData?.nodes) {
      setLocalNodes(roadmapData.nodes);
    }
  }, [roadmapData?.nodes]);

  // Mutations
  const progressMutation = useMutation({
    mutationFn: async ({ slug, status }: { slug: string, status: string }) => {
      await roadmapApi.updateNodeProgress(slug, status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roadmap', activeTab] });
      queryClient.invalidateQueries({ queryKey: ['roadmap-progress'] });
    },
    onError: () => toast.error('Failed to update progress')
  });

  const createNodeMutation = useMutation({
    mutationFn: async (data: any) => await roadmapApi.createNode(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roadmap', activeTab] });
      toast.success('Node created.');
      setActiveNodeParams(null);
      setNodeTitle('');
      setNodeLevel('beginner');
    }
  });

  const updateNodeMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string, data: any }) => await roadmapApi.updateNode(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roadmap', activeTab] });
      setActiveNodeParams(null);
    }
  });

  const deleteNodeMutation = useMutation({
    mutationFn: async (id: string) => await roadmapApi.deleteNode(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roadmap', activeTab] });
      toast.success('Node deleted.');
    }
  });

  const createEdgeMutation = useMutation({
    mutationFn: async (data: any) => await roadmapApi.createEdge(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roadmap', activeTab] });
      toast.success('Edge connected.');
    }
  });

  const deleteEdgeMutation = useMutation({
    mutationFn: async ({ fromId, toId }: { fromId: string, toId: string }) => await roadmapApi.deleteEdge(fromId, toId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roadmap', activeTab] });
      toast.success('Edge deleted.');
    }
  });

  const handleStatusToggle = (e: React.MouseEvent, slug: string, currentStatus: string) => {
    e.stopPropagation();
    if (!user) {
      toast('Sign in to track progress', { icon: '🔒' });
      return;
    }
    const nextStatusMap: Record<string, string> = {
      'not_started': 'in_progress',
      'in_progress': 'completed',
      'completed': 'not_started'
    };
    progressMutation.mutate({ slug, status: nextStatusMap[currentStatus] || 'in_progress' });
  };

  // Canvas calculations
  const edges = useMemo(() => roadmapData?.edges || [], [roadmapData]);
  const categoryInfo = roadmapData?.category;

  const getCanvasDimensions = () => {
    if (!localNodes.length) return { width: 1000, height: 600 };
    const maxX = Math.max(...localNodes.map((n: any) => n.positionX));
    const maxY = Math.max(...localNodes.map((n: any) => n.positionY));
    return { width: Math.max(maxX + 400, 1000), height: Math.max(maxY + 300, 600) };
  };

  const { width: canvasWidth, height: canvasHeight } = getCanvasDimensions();

  const completedCount = localNodes.filter((n: any) => n.userStatus === 'completed').length;
  const totalNodes = localNodes.length;
  const progressPct = totalNodes > 0 ? (completedCount / totalNodes) * 100 : 0;

  // Event Handlers for Dragging
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isEditMode) return;
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setMousePos({ x, y });

    if (draggedNode) {
      const dx = e.clientX - draggedNode.startX;
      const dy = e.clientY - draggedNode.startY;
      setLocalNodes(prev => prev.map(n => 
        n.id === draggedNode.id 
          ? { ...n, positionX: Math.max(0, draggedNode.initialX + dx), positionY: Math.max(0, draggedNode.initialY + dy) }
          : n
      ));
    }
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    if (!isEditMode) return;
    
    // Drop node
    if (draggedNode) {
      const node = localNodes.find(n => n.id === draggedNode.id);
      if (node) {
        updateNodeMutation.mutate({ id: node.id, data: { positionX: node.positionX, positionY: node.positionY } });
      }
      setDraggedNode(null);
    }

    // Drop edge in empty space (cancel)
    if (draggedEdgeStart) {
      setDraggedEdgeStart(null);
    }
  };

  const handleCanvasClick = (e: React.MouseEvent) => {
    if (!isEditMode) return;
    if (draggedNode || draggedEdgeStart) return; // Prevent triggering if we were just dragging

    if (!containerRef.current) return;
    // ensure we are clicking on the canvas directly
    if ((e.target as HTMLElement).tagName !== 'DIV' || (e.target as HTMLElement).id !== 'roadmap-canvas') return;
    
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.round(e.clientX - rect.left) - 80);
    const y = Math.max(0, Math.round(e.clientY - rect.top) - 36);
    
    setNodeTitle('');
    setNodeLevel('beginner');
    setActiveNodeParams({ x, y, isEdit: false });
  };

  // SVG Edge Generator
  const renderEdge = (startX: number, startY: number, endX: number, endY: number, isOptional: boolean, key: string, onDelete?: () => void) => {
    const controlX = startX + Math.max(50, (endX - startX) / 2);
    const pathD = `M ${startX} ${startY} C ${controlX} ${startY}, ${controlX} ${endY}, ${endX - 5} ${endY}`;
    return (
      <g key={key}>
        {/* Invisible thicker path for easier hovering/deleting */}
        {isEditMode && onDelete && (
           <path
             d={pathD}
             fill="none"
             stroke="transparent"
             strokeWidth="20"
             style={{ cursor: 'crosshair', pointerEvents: 'stroke' }}
             onClick={(e) => {
               e.stopPropagation();
               if(window.confirm('Delete this connection?')) onDelete();
             }}
           />
        )}
        <path
          d={pathD}
          fill="none"
          stroke={isOptional ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.15)'}
          strokeWidth="1.5"
          strokeDasharray={isOptional ? '4 4' : 'none'}
          markerEnd="url(#arrowhead)"
          style={{ pointerEvents: 'none' }}
        />
      </g>
    );
  };

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#0A0A0A', color: '#fff', height: '100%' }}>
      {/* Header */}
      <div style={{ padding: '32px 32px 0 32px', position: 'relative' }}>
        <h1 style={{ fontSize: 28, fontWeight: 600, margin: '0 0 8px 0', fontFamily: 'DM Sans' }}>Learning Roadmap</h1>
        <p style={{ color: '#A0A0A0', fontSize: 14, margin: '0 0 24px 0' }}>Step-by-step algorithmic curriculum.</p>
        
        {/* Progress summary for tab */}
        {totalNodes > 0 && (
          <div style={{ position: 'absolute', top: 32, right: 32, width: 200 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13, color: '#A0A0A0' }}>
              <span>{completedCount} / {totalNodes} completed</span>
              <span>{Math.round(progressPct)}%</span>
            </div>
            <div style={{ height: 4, background: '#262626', borderRadius: 2 }}>
              <div style={{ height: '100%', width: `${progressPct}%`, background: '#fff', borderRadius: 2, transition: 'width 0.3s' }} />
            </div>
          </div>
        )}

        {/* Categories row */}
        <div style={{ display: 'flex', gap: 24, borderBottom: '1px solid #262626', alignItems: 'center' }}>
          {CATEGORIES.map(cat => (
            <button
              key={cat.slug}
              onClick={() => setActiveTab(cat.slug)}
              style={{
                padding: '12px 4px',
                background: 'none',
                border: 'none',
                borderBottom: activeTab === cat.slug ? `2px solid ${categoryInfo?.color || '#fff'}` : '2px solid transparent',
                color: activeTab === cat.slug ? '#fff' : '#505050',
                cursor: 'pointer',
                fontSize: 14,
                fontWeight: activeTab === cat.slug ? 500 : 400,
                transition: 'all 0.2s'
              }}
            >
              {cat.title}
            </button>
          ))}
          <div style={{ flex: 1 }} />
          {isAdmin && (
            <button
              onClick={() => setIsEditMode(!isEditMode)}
              style={{
                background: isEditMode ? '#ff4444' : '#262626',
                color: '#fff',
                border: 'none',
                padding: '6px 12px',
                borderRadius: 4,
                fontSize: 13,
                cursor: 'pointer',
                marginBottom: 8
              }}
            >
              {isEditMode ? 'Done Editing' : 'Edit Roadmap'}
            </button>
          )}
        </div>
      </div>

      {/* Main Canvas */}
      <div 
        style={{ flex: 1, position: 'relative', overflow: 'auto', padding: 40 }}
      >
        {isLoading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#505050' }}>Loading roadmap...</div>
        ) : (
          <div 
            id="roadmap-canvas"
            ref={containerRef}
            style={{ position: 'relative', width: canvasWidth, height: canvasHeight, minWidth: '100%', margin: '0 auto' }}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onClick={handleCanvasClick}
          >
            
            {/* SVG Edges Layer */}
            <svg style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 1, overflow: 'visible' }}>
              <defs>
                <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                  <polygon points="0 0, 10 3.5, 0 7" fill="rgba(255,255,255,0.15)" />
                </marker>
              </defs>
              
              {/* Existing Edges */}
              {edges.map((edge: any) => {
                const fromNode = localNodes.find((n: any) => n.id === edge.fromId);
                const toNode = localNodes.find((n: any) => n.id === edge.toId);
                if (!fromNode || !toNode) return null;

                const startX = fromNode.positionX + 160; 
                const startY = fromNode.positionY + 36;
                const endX = toNode.positionX;
                const endY = toNode.positionY + 36;
                
                return renderEdge(startX, startY, endX, endY, edge.type === 'optional', edge.id, () => {
                   deleteEdgeMutation.mutate({ fromId: edge.fromId, toId: edge.toId });
                });
              })}

              {/* Draft Dragging Edge */}
              {draggedEdgeStart && (() => {
                const startNode = localNodes.find(n => n.id === draggedEdgeStart);
                if (!startNode) return null;
                return renderEdge(startNode.positionX + 160, startNode.positionY + 36, mousePos.x, mousePos.y, false, 'draft');
              })()}
            </svg>

            {/* Nodes Layer */}
            {localNodes.map((node: any) => {
              const bDiff = node.difficulty === 'beginner' ? '#fff' : node.difficulty === 'intermediate' ? '#A0A0A0' : '#606060';
              
              return (
                <div
                  key={node.id}
                  onMouseDown={(e) => {
                    if (!isEditMode) return;
                    e.stopPropagation();
                    setDraggedNode({ id: node.id, initialX: node.positionX, initialY: node.positionY, startX: e.clientX, startY: e.clientY });
                  }}
                  onMouseUp={(e) => {
                     if (isEditMode && draggedEdgeStart && draggedEdgeStart !== node.id) {
                         e.stopPropagation();
                         createEdgeMutation.mutate({ fromId: draggedEdgeStart, toId: node.id });
                         setDraggedEdgeStart(null);
                     }
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!isEditMode) navigate(`/learning/${node.slug}`);
                  }}
                  style={{
                    position: 'absolute',
                    left: node.positionX,
                    top: node.positionY,
                    width: 160,
                    height: 72,
                    background: '#111111',
                    border: '1px solid #262626',
                    borderRadius: 12,
                    padding: '12px 14px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    cursor: isEditMode ? 'grab' : 'pointer',
                    zIndex: draggedNode?.id === node.id ? 10 : 2,
                    borderLeft: `3px solid ${bDiff}`,
                    boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
                    userSelect: 'none'
                  }}
                >
                  <div style={{ pointerEvents: 'none' }}>
                    <div style={{ fontSize: 10, textTransform: 'uppercase', color: '#606060', marginBottom: 4, fontWeight: 600 }}>{node.difficulty}</div>
                    <div style={{ fontSize: 13, fontFamily: 'DM Sans', fontWeight: 500, color: '#fff', lineHeight: 1.2 }}>{node.title}</div>
                  </div>
                  
                  {/* Status / Delete trigger */}
                  {!isEditMode && (
                  <button
                    onClick={(e) => handleStatusToggle(e, node.slug, node.userStatus)}
                    style={{ position: 'absolute', right: 12, bottom: 12, width: 14, height: 14, borderRadius: '50%', background: node.userStatus === 'completed' ? '#fff' : node.userStatus === 'in_progress' ? '#A0A0A0' : 'transparent', border: node.userStatus === 'not_started' ? '2px solid #262626' : 'none', cursor: 'pointer', padding: 0 }}
                  />)}

                  {isEditMode && (
                    <>
                      {/* Edit node button */}
                      <button 
                        onMouseDown={e => e.stopPropagation()}
                        onClick={(e) => { 
                          e.stopPropagation(); 
                          setNodeTitle(node.title);
                          setNodeLevel(node.difficulty);
                          setActiveNodeParams({ id: node.id, x: node.positionX + 20, y: node.positionY + 80, isEdit: true });
                        }}
                        style={{ position: 'absolute', right: 28, top: 4, background: 'none', border: 'none', color: '#4CAF50', fontSize: 14, cursor: 'pointer', padding: 4 }}
                      >✎</button>

                      {/* Delete node button */}
                      <button 
                        onMouseDown={e => e.stopPropagation()}
                        onClick={(e) => { 
                          e.stopPropagation(); 
                          if(window.confirm(`Delete node ${node.title}?`)) deleteNodeMutation.mutate(node.id);
                        }}
                        style={{ position: 'absolute', right: 8, top: 4, background: 'none', border: 'none', color: '#ff4444', fontSize: 14, cursor: 'pointer', padding: 4 }}
                      >✕</button>

                      {/* Connection Handle Right (Output) */}
                      <div 
                         onMouseDown={(e) => {
                            e.stopPropagation();
                            setDraggedEdgeStart(node.id);
                         }}
                         style={{ position: 'absolute', right: -6, top: 30, width: 12, height: 12, borderRadius: '50%', background: '#fff', border: '2px solid #111', cursor: 'crosshair', pointerEvents: 'auto' }}
                      />
                      
                      {/* Connection Handle Left (Input) - Used purely as a visual drop target for edges */}
                      <div style={{ position: 'absolute', left: -6, top: 30, width: 12, height: 12, borderRadius: '50%', background: '#606060', border: '2px solid #111', pointerEvents: 'none' }} />
                    </>
                  )}
                </div>
              );
            })}

            {/* Modal for new/edit node */}
            {isEditMode && activeNodeParams && (
               <div 
                 onMouseDown={e => e.stopPropagation()}
                 onClick={e => e.stopPropagation()}
                 style={{
                   position: 'absolute',
                   left: activeNodeParams.x,
                   top: activeNodeParams.y,
                   background: '#1A1A1A',
                   border: '1px solid #333',
                   borderRadius: 8,
                   padding: 16,
                   zIndex: 20,
                   width: 200,
                   boxShadow: '0 8px 24px rgba(0,0,0,0.8)'
                 }}
               >
                 <h4 style={{ margin: '0 0 12px 0', fontSize: 13, color: '#A0A0A0' }}>{activeNodeParams.isEdit ? 'Edit Topic' : 'New Topic'}</h4>
                 <input 
                   autoFocus
                   placeholder="Topic logic (e.g. SVM)" 
                   value={nodeTitle}
                   onChange={e => setNodeTitle(e.target.value)}
                   style={{ width: '100%', boxSizing: 'border-box', background: '#0D0D0D', border: '1px solid #262626', color: '#fff', padding: '6px 10px', borderRadius: 4, marginBottom: 12, fontSize: 13, outline: 'none' }}
                 />
                 <select 
                   value={nodeLevel}
                   onChange={e => setNodeLevel(e.target.value)}
                   style={{ width: '100%', boxSizing: 'border-box', background: '#0D0D0D', border: '1px solid #262626', color: '#fff', padding: '6px 10px', borderRadius: 4, marginBottom: 16, fontSize: 13, outline: 'none' }}
                 >
                   <option value="beginner">Beginner</option>
                   <option value="intermediate">Intermediate</option>
                   <option value="advanced">Advanced</option>
                 </select>
                 <div style={{ display: 'flex', gap: 8 }}>
                    <button 
                      onClick={() => setActiveNodeParams(null)}
                      style={{ flex: 1, background: 'transparent', border: '1px solid #333', color: '#A0A0A0', padding: '6px 0', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}
                    >Cancel</button>
                    <button 
                      onClick={() => {
                        if(!nodeTitle.trim()) return;
                        const slug = nodeTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-');
                        if (activeNodeParams.isEdit && activeNodeParams.id) {
                          updateNodeMutation.mutate({
                            id: activeNodeParams.id,
                            data: {
                              title: nodeTitle,
                              slug,
                              difficulty: nodeLevel
                            }
                          });
                        } else {
                          createNodeMutation.mutate({
                            categoryId: activeTab,
                            title: nodeTitle,
                            slug,
                            difficulty: nodeLevel,
                            positionX: activeNodeParams.x,
                            positionY: activeNodeParams.y
                          });
                        }
                      }}
                      style={{ flex: 1, background: '#fff', border: 'none', color: '#000', padding: '6px 0', borderRadius: 4, cursor: 'pointer', fontSize: 12, fontWeight: 500 }}
                    >Save</button>
                 </div>
               </div>
            )}
          </div>
        )}
      </div>

      {/* Legend */}
      <div style={{ height: 60, borderTop: '1px solid #1A1A1A', display: 'flex', alignItems: 'center', padding: '0 32px', gap: 24, fontSize: 12, color: '#606060' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 10, height: 10, borderRadius: '50%', border: '2px solid #262626' }} /> Not started
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#A0A0A0' }} /> In progress
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#fff' }} /> Completed
        </div>
        <div style={{ width: 1, height: 16, background: '#262626', margin: '0 8px' }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 24, height: 2, background: 'rgba(255,255,255,0.15)' }} /> Required
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 24, height: 2, background: 'rgba(255,255,255,0.06)' }} /> Optional
        </div>
      </div>
    </div>
  );
}
