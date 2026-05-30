import { useState, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, GitFork, ArrowUp, Bookmark, Users, Save, History, Loader2, FlaskConical, Globe, Lock, Trash2, Settings, Play, Plus, Trash, File as FileIcon } from 'lucide-react';
import { projectsApi } from '../../api/projects.api';
import { sectionsApi } from '../../api/sections.api';
import { collaboratorsApi } from '../../api/collaborators.api';
import { useAuthStore } from '../../store/authStore';
import toast from 'react-hot-toast';
import Editor from '@monaco-editor/react';
import { useCreateBlockNote } from "@blocknote/react";
import { BlockNoteView } from "@blocknote/mantine";
import "@blocknote/core/fonts/inter.css";
import "@blocknote/mantine/style.css";

type WorkspaceTab = 'overview' | 'theory' | 'formula' | 'code' | 'experiments' | 'visualizations' | 'notes';

const TABS: [WorkspaceTab, string][] = [
  ['overview', 'Overview'],
  ['theory', 'Theory'],
  ['formula', 'Formula'],
  ['code', 'Code'],
  ['experiments', 'Experiments'],
  ['visualizations', 'Visualizations'],
  ['notes', 'Notes'],
];

import { useExecution } from '../../socket/useExecution';

function WorkspaceCodePanel({ projectId, canEdit }: { projectId: string; canEdit: boolean }) {
  const qc = useQueryClient();
  const [dirty, setDirty] = useState(false);
  const { data, isLoading } = useQuery({
    queryKey: ['section', projectId, 'code'],
    queryFn: () => sectionsApi.getSection(projectId, 'code'),
    enabled: !!projectId,
  });

  const rawContent = data?.data?.data?.content ?? data?.data?.content ?? {};
  // To handle backward compatibility with single string files:
  const initialFiles = typeof rawContent === 'string' ? { 'main.py': rawContent } : (rawContent.files || {});
  const initialActive = typeof rawContent === 'string' ? 'main.py' : (rawContent.activeFile || '');

  const [files, setFiles] = useState<Record<string, string>>(initialFiles);
  const [activeFile, setActiveFile] = useState<string>(initialActive);
  const [newFilePrompt, setNewFilePrompt] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  
  const { state: execState, run } = useExecution(projectId);

  const getLang = (f: string) => f.endsWith('.py') ? 'python' : f.endsWith('.js') ? 'javascript' : f.endsWith('.ts') ? 'typescript' : 'plaintext';

  const updateMutation = useMutation({
    mutationFn: (c: any) => sectionsApi.updateSection(projectId, 'code', c, 'Update code'),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['section', projectId, 'code'] });
      setDirty(false);
      toast.success('Code saved');
    },
    onError: () => toast.error('Save failed'),
  });

  const handleEditorChange = (val: string | undefined) => {
    if (val === undefined || !activeFile) return;
    const nextFiles = { ...files, [activeFile]: val };
    setFiles(nextFiles);
    setDirty(true);
  };

  const addFile = () => {
    if (newFileName && !files[newFileName]) {
      const nextFiles = { ...files, [newFileName]: '' };
      setFiles(nextFiles);
      setActiveFile(newFileName);
      setDirty(true);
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
      setDirty(true);
    }
  };

  const handleSave = () => {
    updateMutation.mutate({ files, activeFile });
  };

  const handleRun = () => {
    if (activeFile && files[activeFile]) {
      run(files[activeFile], getLang(activeFile));
      // Triggers backend code execution via socket emission implicitly using run()
    }
  };

  if (isLoading) return <div style={{ padding: 24, display: 'flex', alignItems: 'center', gap: 10, color: '#606060' }}><Loader2 size={18} style={{ animation: 'spin 0.8s linear infinite' }} /> Loading Code...</div>;

  return (
    <div style={{ padding: 24, paddingBottom: 60 }} data-color-mode="dark">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h3 style={{ color: '#FFFFFF', fontSize: 16, fontWeight: 600, textTransform: 'capitalize' }}>Code</h3>
        {canEdit && (
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              onClick={handleSave}
              disabled={!dirty || updateMutation.isPending}
              style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 16px', background: dirty ? '#FFFFFF' : '#1A1A1A', color: dirty ? '#000000' : '#404040', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: dirty ? 'pointer' : 'not-allowed', transition: 'all 0.2s' }}>
              {updateMutation.isPending ? <Loader2 size={13} style={{ animation: 'spin 0.8s linear infinite' }} /> : <Save size={13} />}
              Save
            </button>
          </div>
        )}
      </div>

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
    </div>
  );
}

function SectionPanel({ projectId, sectionType, canEdit }: { projectId: string; sectionType: string; canEdit: boolean }) {
  const qc = useQueryClient();
  const [dirty, setDirty] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['section', projectId, sectionType],
    queryFn: () => sectionsApi.getSection(projectId, sectionType),
    enabled: !!projectId && !!sectionType,
  });

  const rawContent = data?.data?.data?.content ?? data?.data?.content ?? '';
  const [localContent, setLocalContent] = useState<any>(null);

  const contentString = typeof (localContent ?? rawContent) === 'string' 
    ? (localContent ?? rawContent) 
    : JSON.stringify(localContent ?? rawContent, null, 2);

  const updateMutation = useMutation({
    mutationFn: (c: any) => sectionsApi.updateSection(projectId, sectionType, c, `Update ${sectionType}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['section', projectId, sectionType] });
      setDirty(false);
      toast.success(`${sectionType} saved`);
    },
    onError: () => toast.error('Save failed'),
  });

  const handleChange = (v: any) => { setLocalContent(v); setDirty(true); };
  const handleSave = () => updateMutation.mutate(localContent ?? rawContent);

  const isBlockNote = ['theory', 'formula', 'notes'].includes(sectionType);
  
  const initialBlocks = useMemo(() => {
     if (!isBlockNote || isLoading) return undefined;
     try {
       if (Array.isArray(rawContent) && rawContent.length > 0) return rawContent;
       if (typeof rawContent === 'string') {
          const trimmed = rawContent.trim();
          if (trimmed.startsWith('[')) {
            const parsed = JSON.parse(trimmed);
            if (Array.isArray(parsed) && parsed.length > 0) return parsed;
          }
       }
     } catch (e) {}
     
     if (typeof rawContent === 'string' && rawContent.length > 0) {
        return [{ type: 'paragraph', content: rawContent }];
     }
     return undefined;
  }, [rawContent, isBlockNote, isLoading]);

  const blockNoteEditor = useCreateBlockNote({
     initialContent: initialBlocks as any
  });

  const handleBlockNoteChange = () => {
    if (blockNoteEditor) {
      handleChange(blockNoteEditor.document);
    }
  };

  if (isLoading) return (
    <div style={{ padding: 24, display: 'flex', alignItems: 'center', gap: 10, color: '#606060' }}>
      <Loader2 size={18} style={{ animation: 'spin 0.8s linear infinite' }} /> Loading {sectionType}...
    </div>
  );

  return (
    <div style={{ padding: 24, paddingBottom: 60 }} data-color-mode="dark">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h3 style={{ color: '#FFFFFF', fontSize: 16, fontWeight: 600, textTransform: 'capitalize' }}>{sectionType}</h3>
        {canEdit && (
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              onClick={handleSave}
              disabled={!dirty || updateMutation.isPending}
              style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 16px', background: dirty ? '#FFFFFF' : '#1A1A1A', color: dirty ? '#000000' : '#404040', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: dirty ? 'pointer' : 'not-allowed', transition: 'all 0.2s' }}>
              {updateMutation.isPending ? <Loader2 size={13} style={{ animation: 'spin 0.8s linear infinite' }} /> : <Save size={13} />}
              Save
            </button>
          </div>
        )}
      </div>

      {sectionType === 'code' ? (
        <div style={{ height: 500, borderRadius: 8, overflow: 'hidden', border: '1px solid #1E1E1E' }}>
          <Editor
            height="100%"
            language="python"
            theme="vs-dark"
            value={contentString}
            options={{ readOnly: !canEdit, minimap: { enabled: false }, fontSize: 15, fontFamily: "'Consolas', 'Courier New', monospace", fontLigatures: false, letterSpacing: 0 }}
            onChange={(val: string | undefined) => { if (canEdit && val !== undefined) handleChange(val); }}
          />
        </div>
      ) : (
        <div style={{ borderRadius: 8, overflow: 'hidden', border: '1px solid #1E1E1E', backgroundColor: '#0D0D0D' }}>
          {blockNoteEditor && (
             <BlockNoteView
               editor={blockNoteEditor}
               theme="dark"
               editable={canEdit}
               onChange={handleBlockNoteChange}
               style={{ minHeight: 400, paddingTop: 16, paddingBottom: 16 }}
             />
          )}
        </div>
      )}
    </div>
  );
}

export function ProjectWorkspacePage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const user = useAuthStore(s => s.user);
  const [tab, setTab] = useState<WorkspaceTab>('overview');
  const [showCollabPanel, setShowCollabPanel] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('editor');

  const [showSettingsPanel, setShowSettingsPanel] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editVisibility, setEditVisibility] = useState('public');

  const { data, isLoading } = useQuery({
    queryKey: ['project', slug],
    queryFn: () => projectsApi.getProject(slug!),
    enabled: !!slug,
  });

  const project = data?.data?.data ?? data?.data;
  const canEdit = project && (project.isOwner || ['editor', 'owner'].includes(project.myRole ?? ''));

  const handleOpenSettings = () => {
    setEditTitle(project.title);
    setEditDesc(project.description ?? '');
    setEditVisibility(project.visibility);
    setShowSettingsPanel(true);
    setShowCollabPanel(false);
  };

  const updateProjectMutation = useMutation({
    mutationFn: () => projectsApi.updateProject(project.id, { title: editTitle, description: editDesc, visibility: editVisibility }),
    onSuccess: () => {
      toast.success('Project updated');
      qc.invalidateQueries({ queryKey: ['project', slug] });
      setShowSettingsPanel(false);
    },
    onError: () => toast.error('Update failed'),
  });

  const currentUser = useAuthStore(state => state.user);

  const deleteProjectMutation = useMutation({
    mutationFn: () => projectsApi.deleteProject(project.id),
    onSuccess: () => {
      toast.success('Project deleted');
      // Invalidate all project lists AND the profile cache so profile page reflects the deletion in real-time
      qc.invalidateQueries({ queryKey: ['projects'] });
      if (currentUser?.username) {
        qc.invalidateQueries({ queryKey: ['profile', currentUser.username] });
      }
      navigate('/projects');
    },
    onError: () => toast.error('Delete failed'),
  });

  const forkMutation = useMutation({
    mutationFn: () => projectsApi.forkProject(project.id),
    onSuccess: (res) => {
      const newSlug = res.data.data?.slug;
      toast.success('Forked!');
      if (newSlug) navigate(`/projects/${newSlug}`);
    },
  });

  const upvoteMutation = useMutation({
    mutationFn: () => projectsApi.upvoteProject(project.id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['project', slug] }),
  });

  const bookmarkMutation = useMutation({
    mutationFn: () => projectsApi.bookmarkProject(project.id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['project', slug] }),
  });

  const inviteMutation = useMutation({
    mutationFn: () => collaboratorsApi.inviteCollaborator(project.id, { email: inviteEmail, role: inviteRole }),
    onSuccess: () => { 
      toast.success(`Invite sent to ${inviteEmail}`); 
      setInviteEmail(''); 
      qc.invalidateQueries({ queryKey: ['project', slug] });
    },
    onError: (err: unknown) => toast.error((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed'),
  });

  if (isLoading) return (
    <div style={{ padding: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 400 }}>
      <Loader2 size={28} style={{ color: '#606060', animation: 'spin 0.8s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  if (!project) return (
    <div style={{ padding: 24, color: '#A0A0A0', fontFamily: 'DM Sans, sans-serif' }}>
      Project not found.{' '}
      <button onClick={() => navigate('/projects')} style={{ background: 'none', border: 'none', color: '#FFFFFF', cursor: 'pointer', textDecoration: 'underline' }}>Go back</button>
    </div>
  );

  return (
    <div style={{ fontFamily: 'DM Sans, sans-serif', display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Page Header */}
      <div style={{ padding: '16px 24px', borderBottom: '1px solid #1A1A1A', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 0 }}>
          <button onClick={() => navigate('/projects')}
            style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: 'none', color: '#606060', cursor: 'pointer', fontSize: 13, flexShrink: 0 }}>
            <ArrowLeft size={14} />
          </button>
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
              <h1 style={{ color: '#FFFFFF', fontSize: 17, fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{project.title}</h1>
              <span style={{ padding: '2px 8px', background: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: 6, color: '#808080', fontSize: 11, flexShrink: 0 }}>{project.difficulty}</span>
              <span style={{ flexShrink: 0 }}>
                {project.visibility === 'public' ? <Globe size={13} style={{ color: '#4CAF50' }} /> : <Lock size={13} style={{ color: '#606060' }} />}
              </span>
            </div>
            <div style={{ color: '#606060', fontSize: 12 }}>{project.category}</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexShrink: 0 }}>
          {!project.isOwner && (
            <button onClick={() => forkMutation.mutate()} disabled={forkMutation.isPending}
              style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', border: '1px solid #262626', borderRadius: 8, background: 'transparent', color: '#FFFFFF', fontSize: 13, cursor: 'pointer' }}>
              <GitFork size={13} /> Fork
            </button>
          )}
          <button onClick={() => upvoteMutation.mutate()}
            style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 12px', border: `1px solid ${project.isUpvoted ? '#404040' : '#262626'}`, borderRadius: 8, background: 'transparent', color: project.isUpvoted ? '#FFFFFF' : '#808080', fontSize: 13, cursor: 'pointer' }}>
            <ArrowUp size={13} /> {project.upvoteCount ?? 0}
          </button>
          <button onClick={() => bookmarkMutation.mutate()}
            style={{ padding: '7px 10px', border: `1px solid ${project.isBookmarked ? '#404040' : '#262626'}`, borderRadius: 8, background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
            <Bookmark size={13} style={{ color: project.isBookmarked ? '#FFFFFF' : '#808080' }} fill={project.isBookmarked ? '#FFFFFF' : 'none'} />
          </button>
          {canEdit && (
            <button onClick={() => { setShowCollabPanel(!showCollabPanel); setShowSettingsPanel(false); }}
              style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', border: '1px solid #262626', borderRadius: 8, background: 'transparent', color: showCollabPanel ? '#FFFFFF' : '#808080', fontSize: 13, cursor: 'pointer' }}>
              <Users size={13} /> Collaborators
            </button>
          )}
          {project.isOwner && (
            <button onClick={handleOpenSettings}
              style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', border: '1px solid #262626', borderRadius: 8, background: showSettingsPanel ? '#262626' : 'transparent', color: showSettingsPanel ? '#FFFFFF' : '#808080', fontSize: 13, cursor: 'pointer' }}>
              <Settings size={13} /> Settings
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 0, paddingLeft: 24, borderBottom: '1px solid #1A1A1A', flexShrink: 0, overflowX: 'auto' }}>
        {TABS.map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)}
            style={{ padding: '10px 18px', background: 'none', border: 'none', cursor: 'pointer', color: tab === key ? '#FFFFFF' : '#606060', fontSize: 14, fontWeight: tab === key ? 600 : 400, borderBottom: `2px solid ${tab === key ? '#FFFFFF' : 'transparent'}`, whiteSpace: 'nowrap' }}>
            {label}
          </button>
        ))}
      </div>

      <div style={{ flex: 1, overflow: 'auto', position: 'relative' }}>
        {/* Settings panel */}
        {showSettingsPanel && (
          <div style={{ position: 'absolute', top: 0, right: 0, bottom: 0, width: 340, background: '#111111', borderLeft: '1px solid #1A1A1A', zIndex: 10, padding: 20, overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ color: '#FFFFFF', fontSize: 15, fontWeight: 600 }}>Project Settings</h3>
              <button onClick={() => setShowSettingsPanel(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#606060', fontSize: 18 }}>✕</button>
            </div>
            
            <div style={{ marginBottom: 16 }}>
              <div style={{ color: '#505050', fontSize: 11, fontWeight: 600, letterSpacing: '0.07em', marginBottom: 8 }}>TITLE</div>
              <input type="text" value={editTitle} onChange={e => setEditTitle(e.target.value)}
                style={{ width: '100%', height: 38, padding: '0 10px', background: '#0D0D0D', border: '1px solid #262626', borderRadius: 7, color: '#FFFFFF', fontSize: 13, outline: 'none', boxSizing: 'border-box' }} />
            </div>

            <div style={{ marginBottom: 16 }}>
              <div style={{ color: '#505050', fontSize: 11, fontWeight: 600, letterSpacing: '0.07em', marginBottom: 8 }}>DESCRIPTION</div>
              <textarea value={editDesc} onChange={e => setEditDesc(e.target.value)} rows={3}
                style={{ width: '100%', padding: '10px', background: '#0D0D0D', border: '1px solid #262626', borderRadius: 7, color: '#FFFFFF', fontSize: 13, outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit', resize: 'vertical' }} />
            </div>

            <div style={{ marginBottom: 20 }}>
              <div style={{ color: '#505050', fontSize: 11, fontWeight: 600, letterSpacing: '0.07em', marginBottom: 8 }}>VISIBILITY</div>
              <select value={editVisibility} onChange={e => setEditVisibility(e.target.value)}
                style={{ width: '100%', height: 38, padding: '0 10px', background: '#0D0D0D', border: '1px solid #262626', borderRadius: 7, color: '#FFFFFF', fontSize: 13, outline: 'none' }}>
                <option value="public">Public</option>
                <option value="private">Private</option>
              </select>
            </div>

            <button onClick={() => updateProjectMutation.mutate()} disabled={updateProjectMutation.isPending || !editTitle}
              style={{ width: '100%', height: 38, background: '#FFFFFF', color: '#000000', border: 'none', borderRadius: 7, fontSize: 14, fontWeight: 600, cursor: 'pointer', marginBottom: 24, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              {updateProjectMutation.isPending ? <Loader2 size={16} style={{ animation: 'spin 0.8s linear infinite' }} /> : 'Save Changes'}
            </button>

            <div style={{ borderTop: '1px dashed #2A2A2A', paddingTop: 24 }}>
              <div style={{ color: '#FF4444', fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Danger Zone</div>
              <p style={{ color: '#808080', fontSize: 12, marginBottom: 12 }}>Once you delete a project, there is no going back. Please be certain.</p>
              <button onClick={() => { if (window.confirm('Are you absolutely sure you want to delete this project?')) deleteProjectMutation.mutate(); }} disabled={deleteProjectMutation.isPending}
                style={{ width: '100%', height: 38, background: 'transparent', border: '1px solid #331111', color: '#FF4444', borderRadius: 7, fontSize: 13, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                {deleteProjectMutation.isPending ? <Loader2 size={14} style={{ animation: 'spin 0.8s linear infinite' }} /> : <Trash2 size={14} />}
                Delete Project
              </button>
            </div>
          </div>
        )}

        {/* Collab panel */}
        {showCollabPanel && (
          <div style={{ position: 'absolute', top: 0, right: 0, bottom: 0, width: 300, background: '#111111', borderLeft: '1px solid #1A1A1A', zIndex: 10, padding: 20, overflowY: 'auto' }}>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ color: '#FFFFFF', fontSize: 15, fontWeight: 600 }}>Collaborators</h3>
              <button onClick={() => setShowCollabPanel(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#606060', fontSize: 18 }}>✕</button>
            </div>
            {/* Existing collaborators */}
            {(project.collaborators ?? []).map((c: any) => {
              const displayName = c.user?.name || c.inviteEmail || 'Pending User';
              const displayChar = displayName[0]?.toUpperCase() || '?';
              return (
              <div key={c.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #1A1A1A' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 24, height: 24, borderRadius: '50%', background: '#262626', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, color: '#A0A0A0', fontWeight: 600 }}>
                    {displayChar}
                  </div>
                  <span style={{ color: '#FFFFFF', fontSize: 14 }}>
                    {displayName} {c.status === 'pending' && <span style={{color: '#808080', fontSize: 11}}>(Pending)</span>}
                  </span>
                </div>
                <span style={{ color: '#606060', fontSize: 12 }}>{c.role}</span>
              </div>
            )})}
            {/* Invite form */}
            <div style={{ marginTop: 20 }}>
              <div style={{ color: '#505050', fontSize: 11, fontWeight: 600, letterSpacing: '0.07em', marginBottom: 12 }}>INVITE</div>
              <input type="email" value={inviteEmail} onChange={e => setInviteEmail(e.target.value)} placeholder="Email address"
                style={{ width: '100%', height: 38, padding: '0 10px', background: '#0D0D0D', border: '1px solid #262626', borderRadius: 7, color: '#FFFFFF', fontSize: 13, outline: 'none', boxSizing: 'border-box', marginBottom: 8 }} />
              <select value={inviteRole} onChange={e => setInviteRole(e.target.value)}
                style={{ width: '100%', height: 38, padding: '0 10px', background: '#0D0D0D', border: '1px solid #262626', borderRadius: 7, color: '#A0A0A0', fontSize: 13, outline: 'none', marginBottom: 10 }}>
                <option value="editor">Editor</option>
                <option value="viewer">Viewer</option>
                <option value="commenter">Commenter</option>
              </select>
              <button onClick={() => inviteMutation.mutate()} disabled={inviteMutation.isPending || !inviteEmail}
                style={{ width: '100%', height: 38, background: '#FFFFFF', color: '#000000', border: 'none', borderRadius: 7, fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
                Send Invite
              </button>
            </div>
          </div>
        )}

        {/* Main content */}
        <div style={{ padding: 0 }}>
          {tab === 'overview' && (
            <div style={{ padding: 24, maxWidth: 840 }}>
              {project.description && (
                <div style={{ marginBottom: 24 }}>
                  <div style={{ color: '#505050', fontSize: 11, fontWeight: 600, letterSpacing: '0.07em', marginBottom: 10 }}>DESCRIPTION</div>
                  <p style={{ color: '#D0D0D0', fontSize: 15, lineHeight: 1.7 }}>{project.description}</p>
                </div>
              )}
              {(project.tags ?? []).length > 0 && (
                <div style={{ marginBottom: 24 }}>
                  <div style={{ color: '#505050', fontSize: 11, fontWeight: 600, letterSpacing: '0.07em', marginBottom: 10 }}>TAGS</div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {project.tags.map((t: string) => (
                      <span key={t} style={{ padding: '4px 12px', background: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: 8, color: '#A0A0A0', fontSize: 13 }}>{t}</span>
                    ))}
                  </div>
                </div>
              )}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
                {[
                  ['Forks', project.forkCount ?? 0],
                  ['Upvotes', project.upvoteCount ?? 0],
                  ['Comments', project.commentCount ?? 0],
                  ['Collaborators', (project.collaborators ?? []).length],
                ].map(([label, value]) => (
                  <div key={String(label)} style={{ padding: 16, borderRadius: 10, background: '#111111', border: '1px solid #1E1E1E' }}>
                    <div style={{ color: '#FFFFFF', fontSize: 22, fontWeight: 700 }}>{value}</div>
                    <div style={{ color: '#606060', fontSize: 13 }}>{label}</div>
                  </div>
                ))}
              </div>
              {project.owner && (
                <div style={{ marginTop: 24, display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ color: '#606060', fontSize: 14 }}>by</div>
                  <button onClick={() => navigate(`/profile/${project.owner.username}`)}
                    style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'none', border: 'none', cursor: 'pointer' }}>
                    <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#262626', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, color: '#A0A0A0' }}>
                      {project.owner.name?.[0]?.toUpperCase()}
                    </div>
                    <span style={{ color: '#A0A0A0', fontSize: 14 }}>{project.owner.name}</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {['theory', 'formula', 'notes'].includes(tab) && project?.id && (
            <SectionPanel key={tab} projectId={project.id} sectionType={tab} canEdit={!!canEdit} />
          )}

          {tab === 'code' && project?.id && (
            <WorkspaceCodePanel key="code" projectId={project.id} canEdit={!!canEdit} />
          )}

          {tab === 'experiments' && (
            <div style={{ padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h3 style={{ color: '#FFFFFF', fontSize: 16, fontWeight: 600 }}>Experiments</h3>
                <button onClick={() => navigate('/experiments')} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', border: '1px solid #262626', borderRadius: 8, background: 'transparent', color: '#A0A0A0', fontSize: 13, cursor: 'pointer' }}>
                  <FlaskConical size={13} /> Go to Experiments
                </button>
              </div>
              <p style={{ color: '#606060', fontSize: 14 }}>Experiments for this project are managed in the Experiments section. Click the button above to view them.</p>
            </div>
          )}

          {tab === 'visualizations' && (
            <div style={{ padding: 24 }}>
              <h3 style={{ color: '#FFFFFF', fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Visualizations</h3>
              <div style={{ padding: 40, textAlign: 'center', borderRadius: 12, border: '1px dashed #1E1E1E', color: '#606060', fontSize: 14 }}>
                Visualizations are generated automatically when experiments complete. Run an experiment to see charts here.
              </div>
            </div>
          )}
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
