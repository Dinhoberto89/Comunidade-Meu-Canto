/* ============================================================
   MIDDLEWARE - AUTHENTICATION & AUTHORIZATION
   ============================================================ */

import { defineMiddleware } from 'astro:middleware';
import { supabase } from './lib/supabase/client';

const PUBLIC_ROUTES = [
  '/',
  '/auth/login',
  '/auth/register',
  '/auth/callback',
  '/api/stripe/webhook',
];

const ADMIN_ROUTES = [
  '/admin',
  '/admin/dashboard',
  '/admin/students',
  '/admin/exercises',
  '/admin/exercises/new',
  '/admin/api',
];

const STUDENT_ROUTES = [
  '/dashboard',
  '/dashboard/exercises',
  '/dashboard/materials',
  '/dashboard/profile',
];

export const onRequest = defineMiddleware(async ({ url, request, locals, redirect, cookies }, next) => {
  const pathname = url.pathname;

  // Skip middleware for public routes and static assets
  if (
    PUBLIC_ROUTES.includes(pathname) ||
    pathname.startsWith('/_astro/') ||
    pathname.startsWith('/favicon') ||
    pathname.startsWith('/manifest') ||
    pathname.startsWith('/api/stripe/webhook') ||
    pathname.match(/\.(ico|png|jpg|jpeg|svg|webp|css|js|map|woff|woff2)$/)
  ) {
    return next();
  }

  // Get session from Supabase Auth
  const authHeader = request.headers.get('Authorization');
  const sessionToken = request.headers.get('X-Session-Token') ||
    cookies.get('sb-access-token')?.value ||
    url.searchParams.get('token');

  let user = null;
  let session = null;

  if (sessionToken) {
    try {
      const { data, error } = await supabase.auth.getUser(sessionToken);
      if (!error && data.user) {
        user = data.user;
        session = { access_token: sessionToken };
      }
    } catch (e) {
      console.error('Auth error:', e);
    }
  } else if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice(7);
    try {
      const { data, error } = await supabase.auth.getUser(token);
      if (!error && data.user) {
        user = data.user;
        session = { access_token: token };
      }
    } catch (e) {
      console.error('Auth error:', e);
    }
  }

  // Set user on locals for API routes
  locals.user = user;
  locals.session = session;

  // Get user profile for role
  let profile = null;
  if (user) {
    const { data } = await supabase
      .from('profiles')
      .select('role, full_name, avatar_url')
      .eq('id', user.id)
      .single();
    profile = data;
    locals.profile = profile;
  }

  // Check admin routes
  const isAdminRoute = ADMIN_ROUTES.some(route => pathname.startsWith(route));
  const isStudentRoute = STUDENT_ROUTES.some(route => pathname.startsWith(route));

  if (isAdminRoute) {
    if (!user) {
      return redirect(`/auth/login?redirect=${encodeURIComponent(pathname)}`);
    }
    if (profile?.role !== 'admin') {
      return redirect('/dashboard');
    }
  }

  if (isStudentRoute || pathname === '/dashboard') {
    if (!user) {
      return redirect(`/auth/login?redirect=${encodeURIComponent(pathname)}`);
    }
    // Check if student has active subscription or is in trial
    // For now, just check if student is active
    const { data: student } = await supabase
      .from('students')
      .select('status')
      .eq('id', user.id)
      .single();

    if (student?.status === 'pending') {
      return redirect('/dashboard/waiting-approval');
    }
    if (student?.status === 'cancelled' || student?.status === 'suspended') {
      return redirect('/dashboard/subscription');
    }
  }

  return next();
});