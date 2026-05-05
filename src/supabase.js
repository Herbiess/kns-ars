import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://cjxabhdzdxavrajlqotp.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNqeGFiaGR6ZHhhdnJhamxxb3RwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc2ODYzNjMsImV4cCI6MjA5MzI2MjM2M30._CNqwDKNzVXnf3vGiGqxCqFV4CApyIEUEfVvQCeL0U4';

export const supabase = createClient(supabaseUrl, supabaseKey);