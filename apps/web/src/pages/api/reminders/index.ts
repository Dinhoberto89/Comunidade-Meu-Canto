/* ============================================================
   REMINDERS API
   ============================================================ */

import type { APIRoute } from 'astro';
import { supabase } from '../../../lib/supabase/client';

/* ---- GET REMINDERS ---- */
export const GET: APIRoute = async ({ url, locals }) => {
  const user = locals.user;
  const profile = locals.profile;

  if (!user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const isAdmin = profile?.role === 'admin';
    const unreadOnly = url.searchParams.get('unread') === 'true';
    const limit = parseInt(url.searchParams.get('limit') || '20');
    const offset = parseInt(url.searchParams.get('offset') || '0');

    let query = supabase
      .from('reminders')
      .select('*')
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (isAdmin) {
      // Admins see all reminders
    } else {
      // Students see global + their individual reminders
      query = query.or(`type.eq.global,target_student_id.eq.${user.id}`);
    }

    if (unreadOnly) {
      query = query.eq('is_read', false);
    }

    const { data, error } = await query;

    if (error) throw error;

    return new Response(JSON.stringify({ reminders: data }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Get reminders error:', error);
    return new Response(JSON.stringify({ error: 'Failed to fetch reminders' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

/* ---- CREATE REMINDER (admin) ---- */
export const POST: APIRoute = async ({ request, locals }) => {
  const user = locals.user;
  const profile = locals.profile;

  if (!user || profile?.role !== 'admin') {
    return new Response(JSON.stringify({ error: 'Forbidden' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const body = await request.json();
    const {
      title,
      message,
      type = 'global',
      target_student_id,
      priority = 'normal',
      scheduled_for,
      metadata = {},
    } = body;

    if (!title || !message) {
      return new Response(JSON.stringify({ error: 'Missing title or message' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (type === 'individual' && !target_student_id) {
      return new Response(JSON.stringify({ error: 'target_student_id required for individual reminders' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const { data, error } = await supabase
      .from('reminders')
      .insert({
        title,
        message,
        type,
        target_student_id: type === 'individual' ? target_student_id : null,
        priority,
        created_by: user.id,
        scheduled_for: scheduled_for || new Date().toISOString(),
        metadata,
      })
      .select()
      .single();

    if (error) throw error;

    // Log audit
    await supabase.from('audit_logs').insert({
      actor_id: user.id,
      action: 'reminder_created',
      resource_type: 'reminder',
      resource_id: data.id,
      new_data: { title, type, target_student_id },
    });

    return new Response(JSON.stringify({ reminder: data }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Create reminder error:', error);
    return new Response(JSON.stringify({ error: 'Failed to create reminder' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

/* ---- MARK AS READ ---- */
export const PATCH: APIRoute = async ({ request, locals }) => {
  const user = locals.user;

  if (!user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const body = await request.json();
    const { reminder_id, mark_all } = body;

    if (mark_all) {
      // Mark all unread reminders as read for this user
      const { error } = await supabase
        .from('reminders')
        .update({ is_read: true, read_at: new Date().toISOString() })
        .or(`type.eq.global,target_student_id.eq.${user.id}`)
        .eq('is_read', false);

      if (error) throw error;

      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (!reminder_id) {
      return new Response(JSON.stringify({ error: 'Missing reminder_id' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Verify user can mark this reminder
    const { data: reminder } = await supabase
      .from('reminders')
      .select('type, target_student_id')
      .eq('id', reminder_id)
      .single();

    if (!reminder) {
      return new Response(JSON.stringify({ error: 'Reminder not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const canRead = reminder.type === 'global' || reminder.target_student_id === user.id;
    if (!canRead) {
      return new Response(JSON.stringify({ error: 'Forbidden' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const { error } = await supabase
      .from('reminders')
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq('id', reminder_id);

    if (error) throw error;

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Mark reminder read error:', error);
    return new Response(JSON.stringify({ error: 'Failed to mark reminder' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

/* ---- DELETE REMINDER (admin) ---- */
export const DELETE: APIRoute = async ({ request, locals }) => {
  const user = locals.user;
  const profile = locals.profile;

  if (!user || profile?.role !== 'admin') {
    return new Response(JSON.stringify({ error: 'Forbidden' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const body = await request.json();
    const { reminder_id } = body;

    if (!reminder_id) {
      return new Response(JSON.stringify({ error: 'Missing reminder_id' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const { error } = await supabase
      .from('reminders')
      .delete()
      .eq('id', reminder_id);

    if (error) throw error;

    // Log audit
    await supabase.from('audit_logs').insert({
      actor_id: user.id,
      action: 'reminder_deleted',
      resource_type: 'reminder',
      resource_id: reminder_id,
    });

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Delete reminder error:', error);
    return new Response(JSON.stringify({ error: 'Failed to delete reminder' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};