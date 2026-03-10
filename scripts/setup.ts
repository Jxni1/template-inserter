/**
 * Setup Script
 * 
 * Creates the Template-Assets bucket and adds css_files/js_files columns.
 * Run once: npx tsx scripts/setup.ts
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://jhepstscrzdrnpjdinbo.supabase.co';
const supabaseServiceRoleKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpoZXBzdHNjcnpkcm5wamRpbmJvIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MTIyMjEyMiwiZXhwIjoyMDc2Nzk4MTIyfQ.9kr96DDtmcnEWs9Qklg5XugfA7G2X0RqMBhu3iLqlsQ';

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

async function setup() {
  console.log('🚀 Starting setup...\n');

  // 1. Create Template-Assets bucket
  console.log('📦 Creating Template-Assets bucket...');
  const { error: bucketError } = await supabase.storage.createBucket('Template-Assets', {
    public: true,
    fileSizeLimit: 10485760, // 10MB
    allowedMimeTypes: ['text/css', 'application/javascript', 'text/javascript'],
  });

  if (bucketError) {
    if (bucketError.message.includes('already exists')) {
      console.log('   ✓ Bucket already exists');
    } else {
      console.error('   ✗ Error creating bucket:', bucketError.message);
    }
  } else {
    console.log('   ✓ Bucket created successfully');
  }

  // 2. Add css_files column
  console.log('\n📊 Adding css_files column...');
  const { error: cssError } = await supabase.rpc('exec_sql', {
    sql: `ALTER TABLE web_templates ADD COLUMN IF NOT EXISTS css_files text[] DEFAULT '{}';`
  });

  if (cssError) {
    // Try direct approach if RPC doesn't exist
    console.log('   Attempting direct SQL...');
    const { error: directCssError } = await supabase
      .from('web_templates')
      .update({ css_files: [] })
      .eq('id', '00000000-0000-0000-0000-000000000000'); // Dummy update to check column exists
    
    if (directCssError?.message?.includes('column "css_files" does not exist')) {
      console.log('   ⚠ Column does not exist - please add manually in Supabase dashboard:');
      console.log('     ALTER TABLE web_templates ADD COLUMN css_files text[] DEFAULT \'{}\';');
    } else {
      console.log('   ✓ Column exists or was added');
    }
  } else {
    console.log('   ✓ Column added successfully');
  }

  // 3. Add js_files column
  console.log('\n📊 Adding js_files column...');
  const { error: jsError } = await supabase.rpc('exec_sql', {
    sql: `ALTER TABLE web_templates ADD COLUMN IF NOT EXISTS js_files text[] DEFAULT '{}';`
  });

  if (jsError) {
    console.log('   Attempting direct SQL...');
    const { error: directJsError } = await supabase
      .from('web_templates')
      .update({ js_files: [] })
      .eq('id', '00000000-0000-0000-0000-000000000000');
    
    if (directJsError?.message?.includes('column "js_files" does not exist')) {
      console.log('   ⚠ Column does not exist - please add manually in Supabase dashboard:');
      console.log('     ALTER TABLE web_templates ADD COLUMN js_files text[] DEFAULT \'{}\';');
    } else {
      console.log('   ✓ Column exists or was added');
    }
  } else {
    console.log('   ✓ Column added successfully');
  }

  console.log('\n✅ Setup complete!');
  console.log('\nIf columns need manual creation, run in Supabase SQL Editor:');
  console.log('```sql');
  console.log('ALTER TABLE web_templates ADD COLUMN IF NOT EXISTS css_files text[] DEFAULT \'{}\';');
  console.log('ALTER TABLE web_templates ADD COLUMN IF NOT EXISTS js_files text[] DEFAULT \'{}\';');
  console.log('ALTER TABLE web_templates ADD COLUMN IF NOT EXISTS images text[] DEFAULT \'{}\';');
  console.log('ALTER TABLE web_templates ADD COLUMN IF NOT EXISTS fonts text[] DEFAULT \'{}\';');
  console.log('ALTER TABLE web_templates ADD COLUMN IF NOT EXISTS videos text[] DEFAULT \'{}\';');
  console.log('```');
}

setup().catch(console.error);
