import React, { useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, BookOpen, Sigma, Terminal, FlaskConical, BarChart3, StickyNote, Plus, Folder, File as FileIcon, Trash, Play } from 'lucide-react';
import { roadmapApi } from '../../api/roadmap.api';
import { learningApi } from '../../api/learning.api';
import { useAuthStore } from '../../store/authStore';
import toast from 'react-hot-toast';

import 'katex/dist/katex.min.css';
import katex from 'katex';
import Editor from '@monaco-editor/react';

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight';
import { common, createLowlight } from 'lowlight';

import { useExecution } from '../../socket/useExecution';
import { useExperiments } from '../../socket/useExperiments';

const lowlight = createLowlight(common);

type SectionType = 'overview' | 'theory' | 'formula' | 'code' | 'experiments' | 'visualizations' | 'notes';

const TABS: [SectionType, string][] = [
  ['overview', 'Overview'],
  ['theory', 'Theory'],
  ['formula', 'Formula'],
  ['code', 'Code'],
  ['experiments', 'Experiments'],
  ['visualizations', 'Visualizations'],
  ['notes', 'Notes']
];

function EmptyState({ icon: Icon, title, subtitle, height = 240, onClick, canEdit }: any) {
  return (
    <div 
      onClick={canEdit ? onClick : undefined}
      style={{
        border: '1px dashed #262626',
        borderRadius: 12,
        background: 'transparent',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        padding: 40,
        color: '#505050',
        height,
        width: '100%',
        cursor: canEdit && onClick ? 'pointer' : 'default'
      }}>
      <Icon size={32} color="#303030" />
      <div style={{ fontSize: 13, fontFamily: 'DM Sans', fontWeight: 500, color: '#505050' }}>{title}</div>
      {subtitle && <div style={{ fontSize: 12, color: '#404040' }}>{subtitle}</div>}
    </div>
  );
}

function SaveStatus({ status }: { status: 'idle'|'saving'|'saved'|'error' }) {
  if (status === 'idle') return null;
  const map = { saving: { c: '#505050', t: 'Saving...' }, saved: { c: '#A0A0A0', t: 'Saved ✓' }, error: { c: '#e07070', t: 'Save failed' } };
  return <div style={{ fontSize: 12, color: map[status].c, marginLeft: 16 }}>{map[status].t}</div>;
}

// ==========================================
// TABS COMPONENTS
// ==========================================

function TheoryTab({ canEdit, data, onSave }: any) {
  const blocks = ['definition', 'intuition', 'mathematical intuition', 'assumptions', 'strengths', 'weaknesses'];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, paddingBottom: 40, maxWidth: 800 }}>
      {blocks.map(block => {
        const isList = block === 'assumptions' || block === 'strengths' || block === 'weaknesses';
        const content = data?.[block];
        return <TheoryBlock key={block} block={block} initialContent={content} isList={isList} canEdit={canEdit} onSave={(v: any) => onSave(block, v)} />;
      })}
    </div>
  );
}

function TheoryBlock({ block, initialContent, isList, canEdit, onSave }: any) {
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState<any>(initialContent || (isList ? [] : ''));
  const [hovered, setHovered] = useState(false);

  const handleSaveWrapper = () => {
    onSave(value);
    setIsEditing(false);
  };

  if (!isEditing && (!value || (isList && value.length === 0))) {
    return (
      <div style={{ background: '#111111', borderRadius: 12, border: '1px solid #262626', padding: 24 }}>
        <h3 style={{ fontSize: 11, textTransform: 'uppercase', color: '#505050', marginBottom: 16 }}>{block}</h3>
        <EmptyState icon={BookOpen} title="Not added yet" height={80} onClick={() => setIsEditing(true)} canEdit={canEdit} />
      </div>
    );
  }

  return (
    <div onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} style={{ background: '#111111', borderRadius: 12, border: '1px solid #262626', padding: 24, position: 'relative' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h3 style={{ fontSize: 11, textTransform: 'uppercase', color: '#505050' }}>{block}</h3>
        {canEdit && !isEditing && hovered && (
          <button onClick={() => setIsEditing(true)} style={{ background: 'none', border: 'none', color: '#A0A0A0', cursor: 'pointer', fontSize: 12 }}>
            Edit
          </button>
        )}
      </div>

      {isEditing ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {!isList ? (
            <textarea
              autoFocus
              value={value}
              onChange={e => setValue(e.target.value)}
              style={{ background: '#0D0D0D', border: '1px solid #505050', borderRadius: 8, color: '#fff', font: '14px DM Sans', lineHeight: 1.7, width: '100%', minHeight: 140, padding: '12px 14px', resize: 'vertical' }}
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {(value as string[]).map((v, i) => (
                <div key={i} style={{ display: 'flex', gap: 8 }}>
                  <input
                    value={v}
                    onChange={(e) => { const nv = [...value]; nv[i] = e.target.value; setValue(nv); }}
                    style={{ flex: 1, background: '#0D0D0D', border: '1px solid #505050', borderRadius: 8, color: '#fff', padding: '8px 12px', fontSize: 14 }}
                  />
                  <button onClick={() => setValue(value.filter((_: any, idx: number) => idx !== i))} style={{ background: 'none', border: 'none', color: '#e07070', cursor: 'pointer' }}>×</button>
                </div>
              ))}
              <button onClick={() => setValue([...value, ''])} style={{ alignSelf: 'flex-start', color: '#505050', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, marginTop: 8, fontSize: 13 }}>
                <Plus size={14} /> Add item
              </button>
            </div>
          )}
          <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
            <button onClick={handleSaveWrapper} style={{ background: '#fff', color: '#000', padding: '6px 12px', borderRadius: 6, fontWeight: 500, fontSize: 13, border: 'none', cursor: 'pointer' }}>Save</button>
            <button onClick={() => { setIsEditing(false); setValue(initialContent || (isList ? [] : '')); }} style={{ background: 'none', color: '#A0A0A0', padding: '6px 12px', borderRadius: 6, fontSize: 13, border: '1px solid #262626', cursor: 'pointer' }}>Cancel</button>
          </div>
        </div>
      ) : (
        <div style={{ color: '#E0E0E0', fontSize: 14, lineHeight: 1.8 }}>
          {!isList ? (
            <div style={{ whiteSpace: 'pre-wrap' }}>{value}</div>
          ) : (
            <ul style={{ paddingLeft: 20, margin: 0 }}>
              {(value as string[]).map((v, i) => <li key={i}>{v}</li>)}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

function FormulaTab({ canEdit, data, onSave }: any) {
  const [formulas, setFormulas] = useState<any[]>(data?.formulas || []);
  const [isAdding, setIsAdding] = useState(false);
  const [newF, setNewF] = useState({ label: '', tex: '', explanation: '' });

  const renderTex = (tex: string) => {
    try {
      return katex.renderToString(tex || '', { throwOnError: false, displayMode: true });
    } catch {
      return '<span style="color:#e07070">Invalid LaTeX</span>';
    }
  };

  const handleSave = () => {
    const updated = [...formulas, newF];
    setFormulas(updated);
    onSave({ formulas: updated });
    setIsAdding(false);
    setNewF({ label: '', tex: '', explanation: '' });
  };

  const handleDelete = (i: number) => {
    if(window.confirm('Delete this formula?')) {
      const updated = formulas.filter((_, idx) => idx !== i);
      setFormulas(updated);
      onSave({ formulas: updated });
    }
  };

  return (
    <div style={{ maxWidth: 800, display: 'flex', flexDirection: 'column', gap: 24, paddingBottom: 40 }}>
      {canEdit && (
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button onClick={() => setIsAdding(true)} style={{ background: 'none', border: '1px solid #262626', color: '#fff', padding: '8px 16px', borderRadius: 8, fontSize: 13, cursor: 'pointer' }}>+ Add Formula</button>
        </div>
      )}

      {formulas.length === 0 && !isAdding && (
         <EmptyState icon={Sigma} title="No formulas added yet" canEdit={canEdit} onClick={() => setIsAdding(true)} />
      )}

      {formulas.map((f, i) => (
        <div key={i} style={{ background: '#111111', border: '1px solid #262626', borderRadius: 12, padding: 24, position: 'relative' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <h4 style={{ fontSize: 11, color: '#505050', textTransform: 'uppercase', margin: 0 }}>{f.label}</h4>
            {canEdit && <button onClick={() => handleDelete(i)} style={{ background: 'none', border: 'none', color: '#A0A0A0', cursor: 'pointer' }}><Trash size={14}/></button>}
          </div>
          <div style={{ fontSize: 18, color: '#fff', textAlign: 'center', padding: '16px 0' }} dangerouslySetInnerHTML={{ __html: renderTex(f.tex) }} />
          {f.explanation && <div style={{ fontSize: 13, color: '#A0A0A0', textAlign: 'center', marginTop: 8 }}>{f.explanation}</div>}
        </div>
      ))}

      {isAdding && (
        <div style={{ background: '#111111', border: '1px solid #262626', borderRadius: 12, padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <input placeholder="Label (e.g. Cost Function)" value={newF.label} onChange={(e) => setNewF({...newF, label: e.target.value})} style={{ background: '#0D0D0D', border: '1px solid #262626', borderRadius: 8, color: '#fff', padding: '10px 14px', fontSize: 14 }} />
          <textarea placeholder="\\sum_{i=1}^n x_i" value={newF.tex} onChange={(e) => setNewF({...newF, tex: e.target.value})} style={{ background: '#0D0D0D', border: '1px solid #262626', borderRadius: 8, color: '#fff', padding: '10px 14px', fontSize: 14, fontFamily: 'monospace', minHeight: 80 }} />
          <div style={{ padding: 16, background: '#0A0A0A', borderRadius: 8, minHeight: 60 }} dangerouslySetInnerHTML={{ __html: renderTex(newF.tex) }} />
          <textarea placeholder="Explanation" value={newF.explanation} onChange={(e) => setNewF({...newF, explanation: e.target.value})} style={{ background: '#0D0D0D', border: '1px solid #262626', borderRadius: 8, color: '#fff', padding: '10px 14px', fontSize: 14, minHeight: 80 }} />
          <div style={{ display: 'flex', gap: 12 }}>
            <button onClick={handleSave} style={{ background: '#fff', color: '#000', padding: '6px 12px', borderRadius: 6, fontWeight: 500, fontSize: 13, border: 'none', cursor: 'pointer' }}>Add Formula</button>
            <button onClick={() => setIsAdding(false)} style={{ background: 'none', color: '#A0A0A0', padding: '6px 12px', borderRadius: 6, fontSize: 13, border: '1px solid #262626', cursor: 'pointer' }}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}

function CodeTab({ canEdit, topicSlug, data, onSave }: any) {
  const [files, setFiles] = useState<Record<string, string>>(data?.files || {});
  const [activeFile, setActiveFile] = useState<string>(data?.activeFile || '');
  const [newFilePrompt, setNewFilePrompt] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  
  const { state: execState, run } = useExecution(topicSlug);

  const getLang = (f: string) => f.endsWith('.py') ? 'python' : f.endsWith('.js') ? 'javascript' : f.endsWith('.ts') ? 'typescript' : 'plaintext';

  const handleEditorChange = (val: string | undefined) => {
    if (val === undefined || !activeFile) return;
    const nextFiles = { ...files, [activeFile]: val };
    setFiles(nextFiles);
    onSave({ files: nextFiles, activeFile });
  };

  const addFile = () => {
    if (newFileName && !files[newFileName]) {
      const nextFiles = { ...files, [newFileName]: '' };
      setFiles(nextFiles);
      setActiveFile(newFileName);
      onSave({ files: nextFiles, activeFile: newFileName });
      setNewFileName('');
      setNewFilePrompt(false);
    }
  };

  const deleteFile = (f: string) => {
    if (window.confirm(`Delete ${f}?`)) {
      const next = { ...files };
      delete next[f];
      setFiles(next);
      if (activeFile === f) setActiveFile(Object.keys(next)[0] || '');
      onSave({ files: next, activeFile: Object.keys(next)[0] || '' });
    }
  };

  const handleRun = () => {
    if (activeFile && files[activeFile]) {
      run(files[activeFile], getLang(activeFile));
      learningApi.executeCode(topicSlug, { code: files[activeFile], language: getLang(activeFile) }).catch(console.error);
    }
  };

  return (
    <div style={{ display: 'flex', height: 600, border: '1px solid #1A1A1A', borderRadius: 12, overflow: 'hidden' }}>
      <div style={{ width: 220, background: '#0D0D0D', borderRight: '1px solid #1E1E1E', display: 'flex', flexDirection: 'column' }}>
        <div style={{ height: 40, borderBottom: '1px solid #1E1E1E', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 12px' }}>
          <span style={{ fontSize: 10, color: '#505050', fontWeight: 600, letterSpacing: 1 }}>EXPLORER</span>
          {canEdit && (
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => setNewFilePrompt(true)} style={{ background: 'none', border: 'none', color: '#A0A0A0', cursor: 'pointer' }}><Plus size={14}/></button>
            </div>
          )}
        </div>
        <div style={{ padding: 8, display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
          {newFilePrompt && (
            <input 
              autoFocus 
              value={newFileName} 
              onChange={e => setNewFileName(e.target.value)} 
              onKeyDown={e => { if(e.key==='Enter') addFile(); if(e.key==='Escape') setNewFilePrompt(false); }}
              placeholder="filename.py"
              style={{ background: '#1A1A1A', border: '1px solid #262626', color: '#fff', padding: '4px 8px', fontSize: 13, marginBottom: 8 }} 
            />
          )}
          {Object.keys(files).map(f => (
            <div key={f} onClick={() => setActiveFile(f)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 8px', background: activeFile === f ? '#1A1A1A' : 'transparent', color: activeFile === f ? '#fff' : '#A0A0A0', fontSize: 13, cursor: 'pointer', borderRadius: 4 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><FileIcon size={14} />{f}</div>
              {canEdit && activeFile === f && <button onClick={(e) => { e.stopPropagation(); deleteFile(f); }} style={{ background: 'none', border: 'none', color: '#505050', cursor: 'pointer' }}><Trash size={12}/></button>}
            </div>
          ))}
          {Object.keys(files).length === 0 && <div style={{ padding: 8, color: '#505050', fontSize: 12 }}>No files added</div>}
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#1E1E1E' }}>
        <div style={{ height: 40, background: '#111111', borderBottom: '1px solid #1E1E1E', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px' }}>
          <div style={{ color: '#fff', fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}><FileIcon size={14} color="#A0A0A0" /> {activeFile || 'No file selected'}</div>
          <button onClick={handleRun} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', color: '#8fd4a0', fontSize: 12, cursor: 'pointer', fontWeight: 600 }}>
            <Play size={12} fill="#8fd4a0" /> RUN
          </button>
        </div>
        <div style={{ flex: 1 }}>
          {activeFile ? (
              <Editor
                height="100%"
                language={getLang(activeFile)}
                value={files[activeFile]}
                onChange={handleEditorChange}
                theme="vs-dark"
                options={{ readOnly: !canEdit, minimap: { enabled: false }, fontFamily: "'Consolas', 'Courier New', monospace", fontSize: 13, padding: { top: 16 }, fontLigatures: false, letterSpacing: 0 }}
              />
          ) : (
             <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#505050', fontSize: 14 }}>Select or create a file to start editing</div>
          )}
        </div>
      </div>

      <div style={{ width: 320, background: '#0D0D0D', borderLeft: '1px solid #1E1E1E', display: 'flex', flexDirection: 'column' }}>
        <div style={{ height: 40, borderBottom: '1px solid #1E1E1E', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 12px' }}>
          <span style={{ fontSize: 10, color: '#505050', fontWeight: 600, letterSpacing: 1 }}>OUTPUT</span>
          {execState.status === 'running' && <span style={{ color: '#505050', fontSize: 11 }}>Running...</span>}
        </div>
        <div style={{ flex: 1, padding: 12, overflowY: 'auto', font: '12px "JetBrains Mono"', color: '#A0A0A0', display: 'flex', flexDirection: 'column', gap: 4 }}>
          {execState.stdout.map((l, i) => <div key={i}>{l}</div>)}
          {execState.stderr.map((l, i) => <div key={i} style={{ color: '#e07070' }}>{l}</div>)}
          {execState.status === 'success' && <div style={{ color: '#8fd4a0', marginTop: 8 }}>✓ Execution completed.</div>}
        </div>
      </div>
    </div>
  );
}

function ExperimentsTab({ topicSlug }: any) {
  const { experiments } = useExperiments(topicSlug);
  const qClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [newRun, setNewRun] = useState({ name: '', hyperparams: { learning_rate: 0.01, epochs: 10 } });

  const { data: exps, refetch } = useQuery({
    queryKey: ['experiments', topicSlug],
    queryFn: async () => {
      const { data } = await learningApi.getExperiments(topicSlug);
      return data;
    }
  });

  const launch = async () => {
     try {
       await learningApi.createExperiment(topicSlug, { name: newRun.name, hyperparams: newRun.hyperparams });
       setShowModal(false);
       refetch();
     } catch (e) {
       console.error(e);
     }
  };

  const displayExps = exps || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 1000 }}>
       <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: 18, margin: 0 }}>Experiments</h2>
          <button onClick={() => setShowModal(true)} style={{ background: '#fff', color: '#000', padding: '8px 16px', borderRadius: 8, fontSize: 13, fontWeight: 500, border: 'none', cursor: 'pointer' }}>+ New Run</button>
       </div>

       <div style={{ background: '#111111', border: '1px solid #262626', borderRadius: 12, overflow: 'hidden' }}>
         <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 13 }}>
           <thead>
             <tr style={{ background: '#161616', borderBottom: '1px solid #262626' }}>
               <th style={{ padding: '12px 16px', color: '#505050', fontWeight: 600, fontSize: 10, textTransform: 'uppercase' }}>Run Name</th>
               <th style={{ padding: '12px 16px', color: '#505050', fontWeight: 600, fontSize: 10, textTransform: 'uppercase' }}>Status</th>
               <th style={{ padding: '12px 16px', color: '#505050', fontWeight: 600, fontSize: 10, textTransform: 'uppercase' }}>Result</th>
             </tr>
           </thead>
           <tbody>
             {displayExps.map((e: any) => {
               const live = experiments[e.id];
               const status = live ? live.status : e.status;
               return (
                 <tr key={e.id} style={{ borderBottom: '1px solid #262626' }}>
                   <td style={{ padding: '16px', color: '#fff' }}>{e.name}</td>
                   <td style={{ padding: '16px', color: status === 'completed' ? '#8fd4a0' : status === 'failed' ? '#e07070' : '#A0A0A0', textTransform: 'capitalize' }}>{status}</td>
                   <td style={{ padding: '16px', color: '#A0A0A0', fontFamily: 'monospace' }}>{e.metrics ? JSON.stringify(e.metrics) : '-'}</td>
                 </tr>
               );
             })}
             {displayExps.length === 0 && (
               <tr><td colSpan={3} style={{ padding: 40, textAlign: 'center', color: '#505050' }}>No experiments run yet</td></tr>
             )}
           </tbody>
         </table>
       </div>

       {showModal && (
         <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
            <div style={{ background: '#111111', border: '1px solid #262626', borderRadius: 12, padding: 24, width: 400, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <h3 style={{ margin: 0, color: '#fff', fontSize: 16 }}>New Experiment Run</h3>
              <input placeholder="Run Name" value={newRun.name} onChange={e => setNewRun({...newRun, name: e.target.value})} style={{ background: '#0D0D0D', border: '1px solid #262626', borderRadius: 8, color: '#fff', padding: '10px 14px', fontSize: 14 }} />
              <div style={{ fontSize: 12, color: '#A0A0A0' }}>Executes using the latest code snapshot in the environment.</div>
              <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                <button onClick={launch} style={{ flex: 1, background: '#fff', color: '#000', padding: '8px', borderRadius: 6, fontWeight: 500, fontSize: 13, border: 'none', cursor: 'pointer' }}>Run</button>
                <button onClick={() => setShowModal(false)} style={{ flex: 1, background: 'none', color: '#A0A0A0', padding: '8px', borderRadius: 6, fontSize: 13, border: '1px solid #262626', cursor: 'pointer' }}>Cancel</button>
              </div>
            </div>
         </div>
       )}
    </div>
  );
}

function VisualizationsTab() {
  return <EmptyState icon={BarChart3} title="No visualizations yet" subtitle="Run experiments emitting [PLOT] metrics to generate visualizations." />;
}

function NotesTab({ canEdit, topicSlug, data, onSave }: any) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Image,
      Placeholder.configure({ placeholder: 'Start writing concepts and notes...' }),
      TaskList,
      TaskItem,
      CodeBlockLowlight.configure({ lowlight })
    ],
    content: data?.notesHtml || '', // Initialize with saved HTML
    editable: canEdit,
    onUpdate: ({ editor }) => {
      // Debounce logic should map to network layer here usually
      onSave({ notesDoc: editor.getJSON(), notesHtml: editor.getHTML() });
    }
  });

  const handleImageUpload = async (e: any) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const { data } = await learningApi.uploadImage(topicSlug, file);
        editor?.chain().focus().setImage({ src: data.url }).run();
      } catch (err) {
        toast.error('Image upload failed');
      }
    }
  };

  if (!editor) return null;

  return (
    <div style={{ maxWidth: 800 }}>
      {canEdit && (
         <div style={{ display: 'flex', gap: 8, marginBottom: 16, padding: '8px', background: '#111111', borderRadius: 8, border: '1px solid #262626', overflowX: 'auto' }}>
            <button onClick={() => editor.chain().focus().toggleBold().run()} style={{ background: editor.isActive('bold') ? '#fff' : 'transparent', color: editor.isActive('bold') ? '#000' : '#A0A0A0', border: 'none', borderRadius: 4, width: 32, height: 32, cursor: 'pointer', fontWeight: 'bold' }}>B</button>
            <button onClick={() => editor.chain().focus().toggleItalic().run()} style={{ background: editor.isActive('italic') ? '#fff' : 'transparent', color: editor.isActive('italic') ? '#000' : '#A0A0A0', border: 'none', borderRadius: 4, width: 32, height: 32, cursor: 'pointer', fontStyle: 'italic' }}>I</button>
            <div style={{ width: 1, background: '#262626', margin: '0 4px' }} />
            <button onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} style={{ background: editor.isActive('heading', { level: 1 }) ? '#fff' : 'transparent', color: editor.isActive('heading', { level: 1 }) ? '#000' : '#A0A0A0', border: 'none', borderRadius: 4, height: 32, padding: '0 8px', cursor: 'pointer', fontWeight: 600 }}>H1</button>
            <button onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} style={{ background: editor.isActive('heading', { level: 2 }) ? '#fff' : 'transparent', color: editor.isActive('heading', { level: 2 }) ? '#000' : '#A0A0A0', border: 'none', borderRadius: 4, height: 32, padding: '0 8px', cursor: 'pointer', fontWeight: 600 }}>H2</button>
            <div style={{ width: 1, background: '#262626', margin: '0 4px' }} />
            <button onClick={() => editor.chain().focus().toggleBulletList().run()} style={{ background: editor.isActive('bulletList') ? '#fff' : 'transparent', color: editor.isActive('bulletList') ? '#000' : '#A0A0A0', border: 'none', borderRadius: 4, height: 32, padding: '0 8px', cursor: 'pointer' }}>• List</button>
            <button onClick={() => editor.chain().focus().toggleCodeBlock().run()} style={{ background: editor.isActive('codeBlock') ? '#fff' : 'transparent', color: editor.isActive('codeBlock') ? '#000' : '#A0A0A0', border: 'none', borderRadius: 4, height: 32, padding: '0 8px', cursor: 'pointer' }}>{'</>'}</button>
            <div style={{ width: 1, background: '#262626', margin: '0 4px' }} />
            <button onClick={() => fileInputRef.current?.click()} style={{ background: 'transparent', color: '#A0A0A0', border: 'none', borderRadius: 4, height: 32, padding: '0 8px', cursor: 'pointer' }}>Image</button>
            <input type="file" ref={fileInputRef} style={{ display: 'none' }} accept="image/*" onChange={handleImageUpload} />
         </div>
      )}
      <div style={{ minHeight: 500, padding: 24, fontSize: 15, lineHeight: 1.8, color: '#E0E0E0', outline: 'none', border: '1px solid #1A1A1A', borderRadius: 12, background: '#111111' }}>
        <EditorContent editor={editor} />
      </div>
      <style>{`
        .ProseMirror { outline: none; }
        .ProseMirror p.is-editor-empty:first-child::before {
          color: #505050;
          content: attr(data-placeholder);
          float: left;
          height: 0;
          pointer-events: none;
        }
        .ProseMirror ul { padding-left: 1.5em; list-style-type: disc; margin-bottom: 0.5em; }
        .ProseMirror ol { padding-left: 1.5em; list-style-type: decimal; margin-bottom: 0.5em; }
        .ProseMirror img { max-width: 100%; border-radius: 8px; }
      `}</style>
    </div>
  );
}

// ==========================================
// MAIN APP ENTRY
// ==========================================
export function Learning() {
  const { nodeSlug } = useParams<{ nodeSlug: string }>();
  const navigate = useNavigate();
  const { user, permissions } = useAuthStore();
  const queryClient = useQueryClient();

  const canEdit = user?.role === 'admin' || permissions.includes('learning_write');

  const [activeTab, setActiveTab] = useState<SectionType>('overview');
  const [saveStatus, setSaveStatus] = useState<'idle'|'saving'|'saved'|'error'>('idle');
  const [editingDesc, setEditingDesc] = useState(false);
  const [descValue, setDescValue] = useState('');

  const { data: nodeData, isLoading: nodeLoading } = useQuery({
    queryKey: ['roadmapNode', nodeSlug],
    queryFn: async () => {
      const res = await roadmapApi.getNode(nodeSlug!);
      return res.data;
    },
    enabled: !!nodeSlug
  });

  const topicSlug = nodeData?.topic?.slug;

  const { data: learningData, isLoading: learningLoading } = useQuery({
    queryKey: ['learningTopic', topicSlug],
    queryFn: async () => {
      const res = await learningApi.getTopic(topicSlug!);
      return res.data;
    },
    enabled: !!topicSlug
  });

  const progressMutation = useMutation({
    mutationFn: async ({ status }: { status: string }) => {
      await learningApi.updateProgress(topicSlug!, { 
        status, 
        completedSections: learningData?.userProgress?.completedSections || [] 
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['learningTopic', topicSlug] });
      queryClient.invalidateQueries({ queryKey: ['roadmapNode', nodeSlug] });
      toast.success('Progress updated');
    }
  });

  if (nodeLoading || learningLoading) {
    return <div style={{ padding: 40, color: '#A0A0A0' }}>Initializing secure learning environment...</div>;
  }

  if (!nodeData || !learningData) {
    return <div style={{ padding: 40, color: '#e07070' }}>Connection severed or topic unreachable.</div>;
  }

  const { node } = nodeData;
  const { topic, sections, userProgress } = learningData;

  const handleSave = async (type: string, newContent: any) => {
    if (!canEdit) return;
    setSaveStatus('saving');
    try {
      let fullContent = { ...sections[type].content, ...newContent };
      await learningApi.updateSection(topicSlug!, type, fullContent);
      setSaveStatus('saved');
      queryClient.invalidateQueries({ queryKey: ['learningTopic', topicSlug] });
      setTimeout(() => setSaveStatus('idle'), 2000);
    } catch(e) {
      setSaveStatus('error');
      console.error(e);
    }
  };

  const handleTheorySave = async (block: string, val: any) => {
     let content = { ...sections['theory'].content, [block]: val };
     await handleSave('theory', content);
  }

  const saveDesc = async () => {
    try {
      await learningApi.updateTopic(topicSlug, { description: descValue });
      queryClient.invalidateQueries({ queryKey: ['learningTopic', topicSlug] });
      setEditingDesc(false);
      toast.success('Description updated');
    } catch(e) { toast.error('Failed to update description'); }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 800 }}>
            <div style={{ background: '#111111', border: '1px solid #262626', borderRadius: 12, padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h2 style={{ fontSize: 16, margin: 0, color: '#fff' }}>About this topic</h2>
                {canEdit && !editingDesc && (
                  <button onClick={() => { setDescValue(topic.description || ''); setEditingDesc(true); }} style={{ background: 'none', border: 'none', color: '#A0A0A0', cursor: 'pointer', fontSize: 12 }}>Edit</button>
                )}
              </div>
              {editingDesc ? (
                <div>
                   <textarea value={descValue} onChange={e => setDescValue(e.target.value)} style={{ width: '100%', background: '#0D0D0D', border: '1px solid #262626', borderRadius: 8, color: '#fff', padding: 12, minHeight: 80, resize: 'vertical', fontFamily: 'inherit', fontSize: 14 }} />
                   <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                     <button onClick={saveDesc} style={{ background: '#fff', color: '#000', padding: '6px 12px', borderRadius: 6, fontWeight: 500, fontSize: 13, border: 'none', cursor: 'pointer' }}>Save</button>
                     <button onClick={() => setEditingDesc(false)} style={{ background: 'transparent', color: '#A0A0A0', padding: '6px 12px', borderRadius: 6, fontSize: 13, border: '1px solid #262626', cursor: 'pointer' }}>Cancel</button>
                   </div>
                </div>
              ) : (
                <p style={{ color: topic.description ? '#A0A0A0' : '#505050', margin: 0, lineHeight: 1.5 }}>
                  {topic.description || "No description yet"}
                </p>
              )}
            </div>
            <div>
              <h3 style={{ fontSize: 13, textTransform: 'uppercase', color: '#606060', fontWeight: 600, letterSpacing: 1, marginBottom: 12 }}>Sections</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
                {TABS.filter(s => s[0] !== 'overview').map(([id, label]) => {
                  const hasContent = Object.keys(sections[id]?.content || {}).length > 0;
                  return (
                    <button key={id} onClick={() => setActiveTab(id)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 16, background: '#111111', border: '1px solid #262626', borderRadius: 12, cursor: 'pointer', textAlign: 'left' }}>
                      <span style={{ color: '#fff', fontSize: 14, fontWeight: 500 }}>{label}</span>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: hasContent ? '#fff' : '#262626' }} />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        );
      case 'theory': return <TheoryTab canEdit={canEdit} data={sections['theory'].content} onSave={handleTheorySave} />;
      case 'formula': return <FormulaTab canEdit={canEdit} data={sections['formula'].content} onSave={(v:any) => handleSave('formula', v)} />;
      case 'code': return <CodeTab canEdit={canEdit} topicSlug={topicSlug} data={sections['code'].content} onSave={(v:any) => handleSave('code', v)} />;
      case 'experiments': return <ExperimentsTab topicSlug={topicSlug} data={sections['experiments'].content} />;
      case 'visualizations': return <VisualizationsTab topicSlug={topicSlug} />;
      case 'notes': return <NotesTab canEdit={canEdit} topicSlug={topicSlug} data={sections['notes'].content} onSave={(v:any) => handleSave('notes', v)} />;
      default: return null;
    }
  };

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#0A0A0A', color: '#fff', height: '100%', overflow: 'hidden' }}>
      <div style={{ height: 60, flexShrink: 0, borderBottom: '1px solid #1A1A1A', display: 'flex', alignItems: 'center', padding: '0 24px', justifyContent: 'space-between', background: '#0D0D0D' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button onClick={() => navigate('/roadmap')} style={{ background: 'none', border: 'none', color: '#A0A0A0', cursor: 'pointer', display: 'flex' }}><ArrowLeft size={18} /></button>
          <h1 style={{ fontSize: 16, margin: 0, fontWeight: 600 }}>{node.title}</h1>
          <div style={{ padding: '4px 8px', background: '#1A1A1A', border: '1px solid #262626', borderRadius: 4, fontSize: 11, color: '#A0A0A0', textTransform: 'capitalize' }}>{topic.difficulty}</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <SaveStatus status={saveStatus} />
          {!canEdit && <div style={{ fontSize: 11, fontWeight: 600, color: '#505050', border: '1px solid #262626', padding: '4px 8px', borderRadius: 4, textTransform: 'uppercase' }}>Read Restricted</div>}
          <select 
            value={userProgress.status}
            onChange={(e) => progressMutation.mutate({ status: e.target.value })}
            style={{ background: '#1A1A1A', border: '1px solid #262626', color: '#fff', padding: '6px 12px', borderRadius: 8, fontSize: 13, outline: 'none', cursor: 'pointer' }}
          >
            <option value="not_started">Not Started</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 32, padding: '0 24px', borderBottom: '1px solid #1A1A1A' }}>
        {TABS.map(([id, label]) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            style={{
              padding: '16px 0', background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, transition: 'all 0.2s', marginBottom: -1,
              borderBottom: activeTab === id ? '2px solid #fff' : '2px solid transparent',
              color: activeTab === id ? '#fff' : '#505050',
              fontWeight: activeTab === id ? 500 : 400,
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', padding: '24px 32px' }}>
        {renderContent()}
      </div>
    </div>
  );
}
