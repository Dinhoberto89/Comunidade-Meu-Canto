/* ============================================================
   EXERCISE PLAYER - Student View
   Video, Audio, PDFs, Progress tracking
   ============================================================ */

import React, { useState, useEffect, useRef } from 'react';
import { Button, Badge, Avatar } from '@meucanto/ui';
import '@meucanto/ui/global.css';
import '../../../styles/global.css';

interface ExercisePlayerProps {
  exerciseId: string;
}

interface Exercise {
  id: string;
  title: string;
  category: string;
  level: string;
  description: string;
  reps: number;
  duration: number;
  video?: string;
  video_provider?: string;
  audio?: string;
  pdfs: Array<{ name: string; url: string }>;
}

interface Assignment {
  is_completed: boolean;
  completed_at?: string;
}

const CATEGORY_ICONS: Record<string, string> = {
  Respiração: 'M3 12h2M7 8v8M11 5v14M15 9v6M19 6v12',
  Vocalizes: 'M12 15a4 4 0 0 0 4-4V6a4 4 0 0 0-8 0v5a4 4 0 0 0 4 4ZM19 11a7 7 0 0 1-14 0M12 18v3M8 21h8',
  Afinação: 'M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zM12 2a10 10 0 0 1 10 10c0 2.21-1.79 4-4 4S8 14.21 8 12 9.79 2 12 2z',
  Ressonância: 'M3 12h2M7 8v8M11 5v14M15 9v6M19 6v12',
  Apoio: 'M3 12h2M7 8v8M11 5v14M15 9v6M19 6v12',
  Interpretação: 'M12 15a4 4 0 0 0 4-4V6a4 4 0 0 0-8 0v5a4 4 0 0 0 4 4ZM19 11a7 7 0 0 1-14 0M12 18v3M8 21h8',
  Aquecimento: 'M3 12h2M7 8v8M11 5v14M15 9v6M19 6v12',
};

export const ExercisePlayer: React.FC<ExercisePlayerProps> = ({ exerciseId }) => {
  const [exercise, setExercise] = useState<Exercise | null>(null);
  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Video
  const [videoType, setVideoType] = useState<'youtube' | 'cloudflare' | 'direct' | 'none'>('none');
  const [videoUrl, setVideoUrl] = useState<string>('');
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Audio
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [audioSpeed, setAudioSpeed] = useState(1);
  const [waveformBars, setWaveformBars] = useState<number[]>([]);
  const audioRef = useRef<HTMLAudioElement>(null);

  // Progress
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    fetchExercise();
  }, [exerciseId]);

  const fetchExercise = async () => {
    try {
      const response = await fetch(`/api/exercises/${exerciseId}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Exercício não encontrado');
      }

      setExercise(data.exercise);
      setAssignment(data.exercise.my_assignment || null);
      setCompleted(data.exercise.my_assignment?.is_completed || false);

      // Determine video type and URL
      if (data.exercise.video) {
        if (data.exercise.video.includes('youtube.com') || data.exercise.video.includes('youtu.be')) {
          setVideoType('youtube');
          const embedUrl = getYouTubeEmbedUrl(data.exercise.video);
          setVideoUrl(embedUrl);
        } else if (data.exercise.video_provider === 'cloudflare_stream') {
          setVideoType('cloudflare');
          // Generate signed URL
          const signedUrl = await generateSignedUrl(data.exercise.video);
          setVideoUrl(signedUrl);
        } else {
          setVideoType('direct');
          setVideoUrl(data.exercise.video);
        }
      }

      // Initialize audio
      if (data.exercise.audio) {
        setTimeout(() => initAudio(data.exercise.audio), 100);
      }

      // Generate waveform
      generateWaveform();

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar exercício');
    } finally {
      setLoading(false);
    }
  };

  const getYouTubeEmbedUrl = (url: string): string => {
    try {
      const u = new URL(url);
      let videoId = '';

      if (u.hostname === 'youtu.be') {
        videoId = u.pathname.slice(1);
      } else if (u.pathname === '/watch') {
        videoId = u.searchParams.get('v') || '';
      } else if (u.pathname.startsWith('/embed/')) {
        videoId = u.pathname.split('/')[2];
      } else if (u.pathname.startsWith('/shorts/')) {
        videoId = u.pathname.split('/')[2];
      }

      if (videoId) {
        return `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1&playsinline=1`;
      }
    } catch {}
    return url;
  };

  const generateSignedUrl = async (videoId: string): Promise<string> => {
    try {
      const res = await fetch(`/api/cloudflare/stream/signed-url`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ videoId, expirationSeconds: 3600 }),
      });
      const data = await res.json();
      return data.url || `https://videodelivery.net/${videoId}/manifest/video.m3u8`;
    } catch {
      return `https://videodelivery.net/${videoId}/manifest/video.m3u8`;
    }
  };

  const initAudio = (src: string) => {
    if (audioRef.current) {
      audioRef.current.src = src;
      audioRef.current.load();
    }
  };

  const generateWaveform = () => {
    const bars: number[] = [];
    for (let i = 0; i < 72; i++) {
      const c = Math.sin(i / 72 * Math.PI);
      bars.push(8 + c * (Math.random() * 26 + 12));
    }
    setWaveformBars(bars);
  };

  // Audio handlers
  const handleAudioTimeUpdate = () => {
    if (!audioRef.current) return;
    setAudioCurrentTime(audioRef.current.currentTime);
    setAudioDuration(audioRef.current.duration || 0);

    // Update waveform progress
    const pct = audioRef.current.currentTime / (audioRef.current.duration || 1);
    const played = Math.floor(pct * waveformBars.length);
    // Visual update handled by CSS classes on bars
  };

  const handleAudioEnded = () => {
    setAudioPlaying(false);
  };

  const handleAudioLoadedMetadata = () => {
    if (audioRef.current) {
      setAudioDuration(audioRef.current.duration);
    }
  };

  const toggleAudio = () => {
    if (!audioRef.current) return;
    if (audioRef.current.paused) {
      audioRef.current.play().catch(console.error);
      setAudioPlaying(true);
    } else {
      audioRef.current.pause();
      setAudioPlaying(false);
    }
  };

  const handleSpeedChange = (speed: number) => {
    setAudioSpeed(speed);
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  };

  const formatTime = (seconds: number): string => {
    if (!isFinite(seconds)) return '00:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Complete exercise
  const handleComplete = async () => {
    try {
      const res = await fetch('/api/practice-logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          exercise_id: exerciseId,
          duration_seconds: Math.round(audioDuration || 0),
          reps_completed: exercise?.reps || 0,
          audio_played_seconds: Math.round(audioCurrentTime),
        }),
      });

      if (res.ok) {
        setCompleted(true);
        setAssignment({ ...(assignment || { is_completed: false }), is_completed: true, completed_at: new Date().toISOString() });
      }
    } catch (err) {
      console.error('Complete error:', err);
    }
  };

  if (loading) {
    return (
      <div class="flex items-center justify-center h-80">
        <div class="animate-spin" style={{ width: 48, height: 48 }}>
          <svg viewBox="0 0 24 24" fill="none" style={{ width: '100%', height: '100%' }}>
            <circle cx="12" cy="12" r="10" stroke="#4A7BC8" strokeWidth="3" strokeLinecap="round" strokeDasharray="31.4 31.4" style={{ opacity: 0.3 }} />
            <path d="M12 2a10 10 0 0 1 10 10" stroke="#D9B96E" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div class="empty-state animate-slide-up">
        <div class="empty-state__icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"/>
            <line x1="15" y1="9" x2="9" y2="15"/>
            <line x1="9" y1="9" x2="15" y2="15"/>
          </svg>
        </div>
        <h3 class="empty-state__title">Erro ao carregar</h3>
        <p class="empty-state__description">{error}</p>
        <Button variant="ghost" onClick={() => window.history.back()}>
          Voltar
        </Button>
      </div>
    );
  }

  if (!exercise) return null;

  return (
    <div class="space-y-6 animate-slide-up">
      {/* Back Link */}
      <a href="/dashboard" class="back-link" onClick={(e) => { e.preventDefault(); window.history.back(); }}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M19 12H5M12 19l-7-7 7-7"/>
        </svg>
        Voltar
      </a>

      {/* Exercise Header */}
      <div class="exercise-header">
        <div>
          <span class="exercise-header__eyebrow text-[#D9B96E] font-medium tracking-wider text-sm">Exercício vocal · {exercise.level}</span>
          <h1 class="exercise-header__title">{exercise.title}</h1>
          <div class="exercise-tags">
            <span class="tag tag--gold">{exercise.category}</span>
            <span class="tag tag--blue">{exercise.level}</span>
          </div>
        </div>
        {!completed && (
          <Button variant="outline" onClick={handleComplete}>
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
            Marcar como concluído
          </Button>
        )}
        {completed && (
          <Badge variant="success" dot>
            Concluído {assignment?.completed_at && formatDate(assignment.completed_at)}
          </Badge>
        )}
      </div>

      {/* Video Section */}
      <div class="video-frame">
        <div class="video-frame__badge">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="6" width="14" height="12" rx="2"/>
            <path d="M16 10l6-3v10l-6-3z"/>
          </svg>
          Vídeo de execução
        </div>

        {videoType === 'none' ? (
          <div class="video-empty">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" style={{width: 48, height: 48, marginBottom: 16, opacity: 0.3}} className="animate-pulse">
              <rect x="2" y="6" width="14" height="12" rx="2"/>
              <path d="M16 10l6-3v10l-6-3z"/>
            </svg>
            Nenhum vídeo adicionado para este exercício
          </div>
        ) : videoType === 'youtube' ? (
          <>
            <iframe
              ref={iframeRef}
              src={videoUrl}
              title={`Vídeo: ${exercise.title}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
            <div className="video-protect-overlay" />
          </>
        ) : videoType === 'cloudflare' ? (
          <>
            <video
              src={videoUrl}
              controls
              controlsList="nodownload noremoteplayback"
              disablePictureInPicture
              onContextMenu={(e) => e.preventDefault()}
              playsInline
              style={{ width: '100%', height: '100%' }}
            />
          </>
        ) : (
          <>
            <video
              src={videoUrl}
              controls
              controlsList="nodownload noremoteplayback"
              disablePictureInPicture
              onContextMenu={(e) => e.preventDefault()}
              playsInline
              style={{ width: '100%', height: '100%' }}
            />
          </>
        )}
      </div>

      {/* Audio Section */}
      {exercise.audio && (
        <div class="audio-panel">
          <div class="audio-panel__header">
            <span class="audio-panel__label">Áudio de acompanhamento</span>
            <span class="audio-panel__time">
              {formatTime(audioCurrentTime)} / {formatTime(audioDuration)}
            </span>
          </div>

          <div class="audio-controls">
            <button
              className="audio-play"
              onClick={toggleAudio}
              aria-label={audioPlaying ? 'Pausar' : 'Reproduzir'}
            >
              <svg
                className="icn"
                viewBox="0 0 24 24"
                fill={audioPlaying ? 'none' : 'currentColor'}
                stroke={audioPlaying ? 'currentColor' : 'none'}
                strokeWidth={audioPlaying ? 1.5 : 0}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {audioPlaying ? (
                  <>
                    <rect x="6" y="4" width="4" height="16" rx="1" />
                    <rect x="14" y="4" width="4" height="16" rx="1" />
                  </>
                ) : (
                  <path d="M8 5v14l11-7z" />
                )}
              </svg>
            </button>

            <div className="wave" role="img" aria-label="Forma de onda do áudio">
              {waveformBars.map((height, i) => (
                <span
                  key={i}
                  style={{
                    height: `${height}px`,
                    className: i < Math.floor((audioCurrentTime / (audioDuration || 1)) * waveformBars.length) ? 'played' : '',
                  }}
                />
              ))}
            </div>
          </div>

          <div className="speed-row">
            <label>Velocidade</label>
            <div className="speed-btns">
              {[0.5, 0.75, 1, 1.25, 1.5, 1.75, 2].map(speed => (
                <button
                  key={speed}
                  className={`speed-btn ${audioSpeed === speed ? 'speed-btn--active' : ''}`}
                  onClick={() => handleSpeedChange(speed)}
                >
                  {speed === 1 ? '1x' : `${speed}x`}
                </button>
              ))}
            </div>
          </div>

          <audio
            ref={audioRef}
            src={exercise.audio}
            preload="metadata"
            onTimeUpdate={handleAudioTimeUpdate}
            onEnded={handleAudioEnded}
            onLoadedMetadata={handleAudioLoadedMetadata}
          />
        </div>
      )}

      {/* Exercise Info */}
      <div className="info-card">
        <div className="info-card__header">
          <div className="info-card__icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 3H6v18h12V9z"/><path d="M14 3v6h6"/><path d="M9 14h6M9 17h4"/>
            </svg>
          </div>
          <h3 className="info-card__title">Sobre este exercício</h3>
        </div>
        <p className="info-card__text" style={{ whiteSpace: 'pre-line' }}>
          {exercise.description}
        </p>
        <div className="reps-box">
          <div className="reps-box__icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 2l4 4-4 4"/>
              <path d="M3 11V9a4 4 0 0 1 4-4h14"/>
              <path d="M7 22l-4-4 4-4"/>
              <path d="M21 13v2a4 4 0 0 1-4 4H3"/>
            </svg>
          </div>
          <div>
            <div className="reps-box__label">Executar</div>
            <div className="reps-box__value">{exercise.reps} vezes</div>
          </div>
        </div>
      </div>

      {/* Materials */}
      <div className="info-card">
        <div className="info-card__header">
          <div className="info-card__icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 3H6v18h12V9z"/><path d="M14 3v6h6"/><path d="M9 14h6M9 17h4"/>
            </svg>
          </div>
          <h3 className="info-card__title">Materiais de apoio</h3>
        </div>
        {exercise.pdfs.length === 0 ? (
          <p style={{ color: 'var(--color-text-dim)', fontSize: 'var(--text-sm)' }}>Nenhum material anexado.</p>
        ) : (
          exercise.pdfs.map((pdf, idx) => (
            <div key={idx} className="pdf-item">
              <div className="pdf-item__icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 3H6v18h12V9z"/><path d="M14 3v6h6"/><path d="M9 14h6M9 17h4"/>
                </svg>
              </div>
              <div className="pdf-item__name">
                <div className="pdf-item__name-title">{pdf.name}</div>
                <div className="pdf-item__name-subtitle">{pdf.url}</div>
              </div>
              <a
                href={pdf.url}
                target="_blank"
                rel="noopener noreferrer"
                className="pdf-item__download"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                  <polyline points="7 10 12 15 17 10"/>
                  <line x1="12" y1="15" x2="12" y2="3"/>
                </svg>
                Abrir
              </a>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export default ExercisePlayer;