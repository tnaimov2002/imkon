/**
 * Seed script — runs the seed.sql against the remote Supabase database.
 * Usage: node supabase/run-seed.mjs
 */
import { readFileSync } from 'fs';
import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Load env from apps/web/.env.local
config({ path: resolve(__dirname, '..', 'apps', 'web', '.env.local') });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing VITE_SUPABASE_URL or key in apps/web/.env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Read and split seed.sql into individual statements
const seedSql = readFileSync(resolve(__dirname, 'seed.sql'), 'utf-8');
const statements = seedSql
  .split(/;\s*\n/)
  .map(s => s.trim())
  .filter(s => s.length > 0 && !s.startsWith('--'));

console.log(`\n🌱 IMKON Seed Runner`);
console.log(`📦 Found ${statements.length} SQL statements`);
console.log(`🔗 Target: ${supabaseUrl}\n`);

let success = 0;
let failed = 0;

for (const stmt of statements) {
  const preview = stmt.substring(0, 60).replace(/\n/g, ' ');
  try {
    const { error } = await supabase.rpc('exec_sql', { sql: stmt + ';' });
    if (error) {
      // Try direct query via REST
      const { error: err2 } = await supabase.from('_seed_dummy').select().limit(0);
      // If we can't use RPC, just log and continue
      console.log(`⚠️  ${preview}... — RPC not available, skipping`);
      failed++;
    } else {
      console.log(`✅ ${preview}...`);
      success++;
    }
  } catch (err) {
    console.log(`⚠️  ${preview}... — ${err.message}`);
    failed++;
  }
}

console.log(`\n📊 Results: ${success} succeeded, ${failed} skipped`);
console.log('💡 If inserts were skipped, apply seed.sql via Supabase Dashboard SQL Editor');
