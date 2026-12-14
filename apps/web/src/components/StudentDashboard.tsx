/* ============================================================
   STUDENT DASHBOARD - REACT COMPONENT
   ============================================================ */

import React, { useState, useEffect } from 'react';
import { Button, Card, CardContent, Badge, Avatar } from '@meucanto/ui';
import '@meucanto/ui/global.css';

interface Exercise {
  id: string;
  title: string;
  category: string;
  level: string;
  description: string;
  reps: number;
  duration: number;
  pdfs: Array<{ name: string; url: string }>;
  video?: string;
  audio?: string;
}

interface Student {
  id: string;
  name: string;
  email: string;
  avatar?: string;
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

const MOCK_EXERCISES: Exercise[] = [
  {
    id: 'ex1',
    title: 'Respiração Diafragmática',
    category: 'Respiração',
    level: 'Iniciante',
    description: 'Este exercício apresenta a base de toda técnica vocal: a respiração diafragmática.\n\nFunção: desenvolver o apoio respiratório, ampliar a capacidade pulmonar e criar estabilidade para sustentar notas longas.',
    reps: 8,
    duration: 10,
    pdfs: [{ name: 'Guia de Respiração', url: '#' }],
    video: '',
    audio: '',
  },
  {
    id: 'ex2',
    title: 'Vocalizes Ascendentes',
    category: 'Vocalizes',
    level: 'Intermediário',
    description: 'Amplie sua extensão vocal com segurança entre os registros.\n\nFunção: transição suave entre peito e cabeça.',
    reps: 6,
    duration: 15,
    pdfs: [],
    video: '',
    audio: '',
  },
  {
    id: 'ex3',
    title: 'Afinação e Ressonância',
    category: 'Afinação',
    level: 'Iniciante',
    description: 'Perceba, ajuste e explore os ressonadores naturais da voz.\n\nFunção: treinar o ouvido harmônico.',
    reps: 10,
    duration: 12,
    pdfs: [],
    video: '',
    audio: '',
  },
];

const MOCK_STUDENT: Student = {
  id: 's1',
  name: 'Ana Costa',
  email: 'ana@email.com',
  initials: 'AC',
};

export const StudentDashboard: React.FC = () => {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [student] = useState<Student>(MOCK_STUDENT);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ active: 0, totalMin: 0, streak: 5 });

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setExercises(MOCK_EXERCISES);
      setStats({
        active: MOCK_EXERCISES.length,
        totalMin: MOCK_EXERCISES.reduce((a, e) => a + e.duration, 0),
        streak: 5,
      });
      setLoading(false);
    }, 300);
  }, []);

  const handleExerciseClick = (exercise: Exercise) => {
    // Navigate to exercise page
    window.location.href = `/dashboard/exercises/${exercise.id}`;
  };

  const formatTime = (minutes: number) => {
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}min` : `${hours}h`;
  };

  if (loading) {
    return (
      <div class="flex items-center justify-center h-64">
        <div class="animate-spin" style={{ width: 40, height: 40 }}>
          <svg viewBox="0 0 24 24" fill="none" style={{ width: '100%', height: '100%' }}>
            <circle cx="12" cy="12" r="10" stroke="#4A7BC8" strokeWidth="3" strokeLinecap="round" strokeDasharray="31.4 31.4" style={{ opacity: 0.3 }} />
            <path d="M12 2a10 10 0 0 1 10 10" stroke="#D9B96E" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </div>
      </div>
    );
  }

  return (
    <div class="space-y-10 animate-slide-up">
      {/* Top Bar */}
      <div class="topbar flex justify-between items-start">
        <div>
          <span class="block text-[#D9B96E] font-medium tracking-wider text-sm mb-3">Que bom te ver por aqui</span>
          <h1 class="font-display font-extrabold tracking-tighter text-4xl text-white mb-2">
            Olá, {student.name.split(' ')[0]}.
          </h1>
          <p class="text-base text-[#7B8CA8]">
            {exercises.length === 0
              ? 'Aguardando exercícios do seu professor.'
              : `Você tem ${exercises.length} exercício${exercises.length !== 1 ? 's' : ''} esperando.`}
          </p>
        </div>
        <Avatar name={student.name} size="lg" />
      </div>

      {/* Stats Bar */}
      <div class="stats-bar grid grid-cols-3 gap-0 border-t border-[#7DA8E8]/06 border-b border-[#7DA8E8]/06 py-6 animate-slide-up" style="animation-delay: 0.1s;">
        <div class="stat-item px-4 first:pl-0 last:pr-0 relative">
          {/*
          <div class="stat-item + .stat-item::before { content: ''; position: absolute; left: 0; top: 15%; bottom: 15%; width: 1px; background: var(--color-line-soft); } */}
          <div class="stat-label">Exercícios ativos</div>
          <div class="stat-value stat-value--blue">{String(stats.active).padStart(2, '0')}</div>
        </div>
        <div class="stat-item px-4 relative">
          <div class="stat-label">Tempo estimado total</div>
          <div class="stat-value">{formatTime(stats.totalMin)}</div>
        </div>
        <div class="stat-item px-4 relative">
          <div class="stat-label">Sequência de estudos</div>
          <div class="stat-value stat-value--gold">{String(stats.streak).padStart(2, '0')}<small>dias</small></div>
        </div>
      </div>

      {/* Exercises Section */}
      <div class="section-head flex justify-between items-baseline gap-4 flex-wrap mb-6 animate-slide-up" style="animation-delay: 0.2s;">
        <h2 class="font-display font-bold text-2xl text-white">Meus exercícios</h2>
        {exercises.length > 0 && (
          <span class="text-sm text-[#7B8CA8]">{exercises.length} exercício{exercises.length !== 1 ? 's' : ''}</span>
        )}
      </div>

      {exercises.length === 0 ? (
        <div class="empty-state animate-slide-up" style="animation-delay: 0.3s;">
          <div class="empty-state__icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="9"/>
              <circle cx="12" cy="12" r="5"/>
              <circle cx="12" cy="12" r="1.5"/>
            </svg>
          </div>
          <h3 class="empty-state__title">Nenhum exercício</h3>
          <p class="empty-state__description">Seu professor preparará exercícios personalizados para você em breve.</p>
        </div>
      ) : (
        <div class="card-grid animate-slide-up" style="animation-delay: 0.3s;">
          {exercises.map((exercise, index) => (
            <article
              key={exercise.id}
              onClick={() => handleExerciseClick(exercise)}
              class="group p-7 rounded-2xl border border-transparent transition-all duration-400 cursor-pointer"
              style={{ background: 'linear-gradient(160deg, rgba(20,42,71,0.4) 0%, rgba(15,31,56,0.2) 100%)' }}
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && handleExerciseClick(exercise)}
              role="button"
              aria-label={`Abrir exercício: ${exercise.title}`}
            >
              <div class="absolute top-6 right-6 font-display font-semibold text-xs text-[#4F5F7A]">
                {String(index + 1).padStart(2, '0')}
              </div>
              <div class="w-11 h-11 rounded-xl bg-[#4A7BC8]/12 grid place-items-center text-[#7DA8E8] mb-5 transition-all duration-400 group-hover:bg-[#4A7BC8]/22 group-hover:scale-105 group-hover:rotate-[-4deg]">
                <svg class="w-5 h-5 stroke-[1.6]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d={CATEGORY_ICONS[exercise.category] || CATEGORY_ICONS['Respiração']} />
                </svg>
              </div>
              <h3 class="font-display font-bold text-xl tracking-tight text-white mb-2">{exercise.title}</h3>
              <p class="text-[#7B8CA8] text-base leading-relaxed mb-5 min-h-[42px] line-clamp-2">
                {exercise.description.split('\n')[0]}
              </p>
              <div class="flex gap-4 pt-4 border-t border-[#7DA8E8]/10 text-xs text-[#7B8CA8] font-medium flex-wrap">
                <span class="flex items-center gap-1.5">
                  <svg class="w-3.5 h-3.5 text-[#4F5F7A] stroke-[1.8]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <circle cx="12" cy="12" r="9"/>
                    <path d="M12 7v5l3 2"/>
                  </svg>
                  {exercise.duration} min
                </span>
                <span class="flex items-center gap-1.5">
                  <svg class="w-3.5 h-3.5 text-[#4F5F7A] stroke-[1.8]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M17 2l4 4-4 4"/>
                    <path d="M3 11V9a4 4 0 0 1 4-4h14"/>
                    <path d="M7 22l-4-4 4-4"/>
                    <path d="M21 13v2a4 4 0 0 1-4 4H3"/>
                  </svg>
                  {exercise.reps}x
                </span>
                <span class="flex items-center gap-1.5">
                  <svg class="w-3.5 h-3.5 text-[#4F5F7A] stroke-[1.8]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M14 3H6v18h12V9z"/>
                    <path d="M14 3v6h6"/>
                    <path d="M9 14h6M9 17h4"/>
                  </svg>
                  {exercise.pdfs.length} PDF{exercise.pdfs.length !== 1 ? 's' : ''}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;