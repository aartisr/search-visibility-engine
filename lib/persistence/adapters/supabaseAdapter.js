import { createClient } from '@supabase/supabase-js';

const TABLE_NAME = 'engine_records';

function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    return null;
  }

  return { url, key };
}

export function createSupabaseAdapter() {
  const config = getSupabaseConfig();
  if (!config) {
    return null;
  }

  const client = createClient(config.url, config.key, {
    auth: { persistSession: false }
  });

  return {
    mode: 'supabase',
    async save(record) {
      const { data, error } = await client
        .from(TABLE_NAME)
        .insert(record)
        .select()
        .single();

      if (error) {
        throw new Error(`Supabase save failed: ${error.message}`);
      }

      return data;
    },
    async list(filters = {}) {
      let query = client
        .from(TABLE_NAME)
        .select('*')
        .order('created_at', { ascending: false });

      if (filters.projectKey) {
        query = query.eq('project_key', filters.projectKey);
      }
      if (filters.stage) {
        query = query.eq('stage', filters.stage);
      }
      if (filters.artifactType) {
        query = query.eq('artifact_type', filters.artifactType);
      }

      const { data, error } = await query;
      if (error) {
        throw new Error(`Supabase read failed: ${error.message}`);
      }

      return data.map(row => ({
        id: row.id,
        projectKey: row.project_key,
        projectName: row.project_name,
        primaryDomain: row.primary_domain,
        stage: row.stage,
        artifactType: row.artifact_type,
        sourceMode: row.source_mode,
        proof: row.proof,
        payload: row.payload,
        createdAt: row.created_at
      }));
    }
  };
}
