
// ========================================
// TRAINIGROOS - CONEXION CON SUPABASE
// ========================================

const SUPABASE_URL =
    "https://byhagjgzcrngckrlwzur.supabase.co";

const SUPABASE_KEY =
    "PEGA_AQUI_LA_CLAVE_PUBLICA_COMPLETA";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

// ========================================
// VERIFICAR CONEXION
// ========================================

async function verificarConexion() {

    try {

        const { data, error } = await supabaseClient
            .from("configuracion")
            .select("nombre_marca")
            .eq("id", 1)
            .single();

        if (error) {

            console.error(
                "ERROR SUPABASE:",
                error.message,
                error.code
            );

        } else {

            console.log(
                "SUPABASE CONECTADO CORRECTAMENTE:",
                data
            );

        }

    } catch (error) {

        console.error(
            "ERROR DE CONEXION:",
            error.message
        );

    }

}

verificarConexion();
