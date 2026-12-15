// Test Supabase Auth directly
const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = 'https://lmirwydgbqbjeengxsoi.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxtaXJ3eWRnYnFiamVlbmd4c29pIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcyODE1NTAsImV4cCI6MjExMjg1NzU1MH0.GeuQ2GPExWg3qTUo-eXwXeEmRIFWuB6CbAo8GahE2QQ';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function testAuth() {
  console.log('Testing Supabase Auth...');
  
  const { data, error } = await supabase.auth.signInWithPassword({
    email: 'marlid.berto@gmail.com',
    password: '123456@'
  });

  if (error) {
    console.error('Auth error:', error.message, error.code);
  } else {
    console.log('Auth success!');
    console.log('User ID:', data.user?.id);
    console.log('Email:', data.user?.email);
    console.log('Session:', !!data.session);
    console.log('Access token:', data.session?.access_token?.substring(0, 20) + '...');
  }
}

testAuth();