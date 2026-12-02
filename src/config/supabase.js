import { createClient } from "@supabase/supabase-js";

process.loadEnvFile();

// a chave secreta ignora as regras de segurança: use somente no back-end
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, {
    auth: { persistSession: false, autoRefreshToken: false }
});

export default supabase;
