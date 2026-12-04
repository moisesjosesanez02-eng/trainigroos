
// ========================================
// TRAINIGROOS - CONEXION CON SUPABASE
// ========================================

const SUPABASE_URL =
    "https://byhagjgzcrngckrlwzur.supabase.co";

const SUPABASE_KEY =
    "PEGA_AQUI_TU_CLAVE_PUBLICA";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

// ========================================
// VERIFICACION DE CONEXION
// ========================================

async function verificarConexion() {

    const { data, error } = await supabaseClient
        .from("configuracion")
        .select("nombre_marca")
        .eq("id", 1)
        .single();

    if (error) {

        console.error("Error de conexion:", error);

    } else {

        console.log("Supabase conectado correctamente:", data);

    }

}

verificarConexion();

