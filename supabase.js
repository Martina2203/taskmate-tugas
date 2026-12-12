
import { createClient } from
"https://esm.sh/@supabase/supabase-js@2";

// Project URL dari Supabase
const supabaseUrl = "https://nraqpubgxundjnyejcde.supabase.co";

// Publishable Key dari Supabase
const supabaseKey = "sb_publishable_xfluii68vPhImH8ZOQTOJw_LkPOtcGs";

// Membuat koneksi Supabase
export const supabase = createClient(
    supabaseUrl,
    supabaseKey
);
