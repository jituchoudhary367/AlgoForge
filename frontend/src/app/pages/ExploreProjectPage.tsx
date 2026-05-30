import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, GitFork, ArrowUp, Bookmark, Users, Loader2 } from 'lucide-react';
import { exploreApi } from '../../api/explore.api';
import { projectsApi } from '../../api/projects.api';
import toast from 'react-hot-toast';

export function ExploreProjectPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['exploreProject', slug],
    queryFn: () => exploreApi.getExploreProject(slug!),
    enabled: !!slug,
  });

  const project = data?.data?.data ?? data?.data;

  const forkMutation = useMutation({
    mutationFn: () => projectsApi.forkProject(project.id),
    onSuccess: (res) => {
      const newSlug = res.data.data?.slug;
      toast.success('Project forked!');
      if (newSlug) navigate(`/projects/${newSlug}`);
    },
  });

  const upvoteMutation = useMutation({
    mutationFn: () => projectsApi.upvoteProject(project.id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['exploreProject', slug] }),
  });

  const bookmarkMutation = useMutation({
    mutationFn: () => projectsApi.bookmarkProject(project.id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['exploreProject', slug] }),
  });

  if (isLoading) {
    return (
      <div style={{ padding: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 400 }}>
        <Loader2 size={28} style={{ color: '#606060', animation: 'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (!project) return (
    <div style={{ padding: 24, color: '#A0A0A0', fontFamily: 'DM Sans, sans-serif' }}>
      Project not found.
    </div>
  );

  return (
    <div style={{ padding: 24, fontFamily: 'DM Sans, sans-serif' }}>
      <button onClick={() => navigate('/explore')}
        style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', cursor: 'pointer', color: '#606060', fontSize: 14, marginBottom: 20 }}>
        <ArrowLeft size={16} /> Back to Explore
      </button>

      <div style={{ maxWidth: 820, margin: '0 auto' }}>
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 12 }}>
            <span style={{ padding: '3px 10px', background: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: 6, color: '#808080', fontSize: 12 }}>{project.category}</span>
            <span style={{ padding: '3px 10px', background: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: 6, color: '#808080', fontSize: 12 }}>{project.difficulty}</span>
          </div>
          <h1 style={{ color: '#FFFFFF', fontSize: 28, fontWeight: 700, marginBottom: 12 }}>{project.title}</h1>
          {project.author && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#262626', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, color: '#A0A0A0', fontWeight: 600 }}>
                {project.author.name?.[0]?.toUpperCase()}
              </div>
              <span style={{ color: '#A0A0A0', fontSize: 14 }}>by {project.author.name}</span>
            </div>
          )}
          <p style={{ color: '#808080', fontSize: 16, lineHeight: 1.6, marginBottom: 20 }}>{project.description}</p>
          {(project.tags || []).length > 0 && (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
              {project.tags.map((t: string) => (
                <span key={t} style={{ padding: '4px 12px', background: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: 8, color: '#808080', fontSize: 13 }}>{t}</span>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', gap: 12 }}>
            <button onClick={() => forkMutation.mutate()} disabled={forkMutation.isPending}
              style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', background: '#FFFFFF', color: '#000000', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
              <GitFork size={15} /> Fork ({project.forkCount ?? 0})
            </button>
            <button onClick={() => upvoteMutation.mutate()} disabled={upvoteMutation.isPending}
              style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', background: 'transparent', color: project.isUpvoted ? '#FFFFFF' : '#A0A0A0', border: `1px solid ${project.isUpvoted ? '#404040' : '#262626'}`, borderRadius: 8, fontSize: 14, cursor: 'pointer' }}>
              <ArrowUp size={15} /> {project.upvoteCount ?? 0}
            </button>
            <button onClick={() => bookmarkMutation.mutate()} disabled={bookmarkMutation.isPending}
              style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', background: 'transparent', color: project.isBookmarked ? '#FFFFFF' : '#A0A0A0', border: `1px solid ${project.isBookmarked ? '#404040' : '#262626'}`, borderRadius: 8, fontSize: 14, cursor: 'pointer' }}>
              <Bookmark size={15} fill={project.isBookmarked ? '#FFFFFF' : 'none'} /> Save
            </button>
          </div>
        </div>

        {/* Sections Preview */}
        {project.sections && (
          <div style={{ borderTop: '1px solid #1A1A1A', paddingTop: 24 }}>
            {(['theory', 'formula', 'code'] as const).filter(s => project.sections?.[s]).map(s => (
              <div key={s} style={{ marginBottom: 24 }}>
                <h3 style={{ color: '#808080', fontSize: 11, fontWeight: 600, letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: 12 }}>{s}</h3>
                <div style={{ padding: 20, background: '#111111', border: '1px solid #1E1E1E', borderRadius: 12, color: '#D0D0D0', fontSize: 14, lineHeight: 1.7 }}>
                  {typeof project.sections[s] === 'string' ? project.sections[s].slice(0, 400) : JSON.stringify(project.sections[s]).slice(0, 400)}
                  {(typeof project.sections[s] === 'string' ? project.sections[s].length : JSON.stringify(project.sections[s]).length) > 400 && '...'}
                </div>
              </div>
            ))}
            <div style={{ textAlign: 'center', padding: '16px 0', borderTop: '1px solid #1A1A1A' }}>
              <button onClick={() => forkMutation.mutate()}
                style={{ padding: '12px 28px', background: '#FFFFFF', color: '#000000', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
                Fork to edit all sections
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
