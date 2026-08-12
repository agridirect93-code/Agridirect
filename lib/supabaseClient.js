import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  "https://fidxfgneiyoppjczzzac.supabase.co/rest/v1/",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZpZHhmZ25laXlvcHBqY3p6emFjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODY0MzM2ODIsImV4cCI6MjEwMjAwOTY4Mn0.9UBa0M5KfKct_3Tknu8dHegrns-dgWK3KyUxufKqA30"
);
