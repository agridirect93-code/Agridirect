import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  "COLLE_TON_URL_ICI",
  "COLLE_TA_CLE_ANON_ICI"
);
