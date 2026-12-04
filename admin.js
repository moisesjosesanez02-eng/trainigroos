
// ========================================
// TRAINIGROOS - PANEL ADMINISTRATIVO
// VERSION 1.0
// ========================================

document.addEventListener("DOMContentLoaded", async () => {

    const loginScreen = document.getElementById("login-screen");
    const adminPanel = document.getElementById("admin-panel");
    const loginForm = document.getElementById("login-form");
    const loginButton = document.getElementById("login-button");
    const loginMessage = document.getElementById("login-message");
    const logoutButton = document.getElementById("logout-button");
    const adminContent = document.getElementById("admin-content");
    const sectionTitle = document.getElementById("section-title");

    const dashboardHTML = adminContent.innerHTML;

    // ========================================
    // COMPROBAR CONEXION CON SUPABASE
    // ========================================

    if (typeof supabaseClient === "undefined") {

        loginMessage.textContent =
            "No se pudo conectar con Supabase.";

        loginMessage.className = "message-error";

        return;

    }

    // ========================================
    // MENSAJES
    // ========================================

    function mostrarMensaje(texto, error = false) {

        loginMessage.textContent = texto;

        loginMessage.className = error
            ? "message-error"
            : "message-success";

    }

    // ========================================
    // VERIFICAR PERMISOS DEL ADMINISTRADOR
    // ========================================

    async function verificarAdministrador(userId) {

        const { data, error } = await supabaseClient
            .from("administradores")
            .select("user_id")
            .eq("user_id", userId)
            .maybeSingle();

        if (error) {
            console.error(error);
            return false;
        }

        return Boolean(data);

    }

    // ========================================
    // MOSTRAR PANTALLAS
    // ========================================

    function mostrarLogin() {

        adminPanel.hidden = true;
        loginScreen.hidden = false;
        loginButton.disabled = false;

        loginForm.reset();

        document.getElementById("admin-email").textContent = "";

        adminContent.innerHTML = dashboardHTML;

    }

    async function mostrarPanel(user) {

        loginScreen.hidden = true;
        adminPanel.hidden = false;

        document.getElementById("admin-email").textContent =
            user.email || "Administrador";

        await cambiarSeccion("dashboard");

    }

    // ========================================
    // INICIAR SESION
    // ========================================

    loginForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        loginButton.disabled = true;
        loginButton.textContent = "Verificando acceso...";

        mostrarMensaje("");

        const email = document
            .getElementById("email").value.trim();

        const password = document
            .getElementById("password").value;

        try {

            const { data, error } = await supabaseClient
                .auth.signInWithPassword({
                    email,
                    password
                });

            if (error) {
                throw new Error(
                    "No fue posible iniciar sesión. Verifica tus credenciales."
                );
            }

            const autorizado = await verificarAdministrador(
                data.user.id
            );

            if (!autorizado) {

                await supabaseClient.auth.signOut({
                    scope: "local"
                });

                throw new Error(
                    "Esta cuenta no tiene permisos administrativos."
                );

            }

            loginForm.reset();

            await mostrarPanel(data.user);

        } catch (error) {

            mostrarMensaje(error.message, true);

        } finally {

            loginButton.disabled = false;
            loginButton.textContent = "Iniciar sesión";

        }

    });

    // ========================================
    // CERRAR SESION
    // ========================================

    logoutButton.addEventListener("click", async () => {

        logoutButton.disabled = true;

        try {

            const { error } =
                await supabaseClient.auth.signOut({
                    scope: "local"
                });

            if (error) {
                console.error(error);
            }

            mostrarLogin();

            mostrarMensaje(
                error
                    ? "Sesión cerrada localmente. Verifica la conexión."
                    : "Sesión cerrada correctamente.",
                Boolean(error)
            );

        } finally {

            logoutButton.disabled = false;

        }

    });

    // ========================================
    // DETECTAR CIERRE DE SESION
    // ========================================

    supabaseClient.auth.onAuthStateChange(
        (event) => {

            if (event === "SIGNED_OUT") {
                mostrarLogin();
            }

        }
    );

    // ========================================
    // CONTADORES DEL DASHBOARD
    // ========================================

    async function contarRegistros(tabla) {

        const { count, error } = await supabaseClient
            .from(tabla)
            .select("*", {
                count: "exact",
                head: true
            });

        if (error) {
            console.error(error);
            return null;
        }

        return count ?? 0;

    }

    async function cargarDashboard() {

        const [servicios, testimonios, pagos] =
            await Promise.all([
                contarRegistros("servicios"),
                contarRegistros("testimonios"),
                contarRegistros("pagos")
            ]);

        const contadores = [
            ["total-servicios", servicios],
            ["total-testimonios", testimonios],
            ["total-pagos", pagos]
        ];

        contadores.forEach(([id, total]) => {

            const elemento = document.getElementById(id);

            if (elemento) {
                elemento.textContent = total ?? "Error";
            }

        });

        const estado = document.getElementById("estado-sitio");

        if (estado) {

            estado.textContent =
                [servicios, testimonios, pagos].includes(null)
                    ? "Revisar conexión"
                    : "Base de datos conectada";

        }

    }

    // ========================================
    // NAVEGACION DEL PANEL
    // ========================================

    const nombresSecciones = {
        dashboard: "Dashboard",
        inicio: "Inicio",
        testimonios: "Testimonios",
        servicios: "Servicios",
        pagos: "Pagos",
        multimedia: "Multimedia",
        apariencia: "Apariencia",
        contacto: "Contacto",
        cuenta: "Mi cuenta"
    };

    async function cambiarSeccion(seccion) {

        if (adminPanel.hidden) return;

        sectionTitle.textContent =
            nombresSecciones[seccion] || "Dashboard";

        document.querySelectorAll(".admin-nav button")
            .forEach(button => {

                button.classList.toggle(
                    "active",
                    button.dataset.section === seccion
                );

            });

        if (seccion === "dashboard") {

            adminContent.innerHTML = dashboardHTML;

            await cargarDashboard();

        } else {

            adminContent.replaceChildren();

            const tarjeta = document.createElement("section");
            tarjeta.className = "form-card";

            const titulo = document.createElement("h2");
            titulo.textContent = nombresSecciones[seccion];

            const mensaje = document.createElement("p");
            mensaje.textContent =
                "Este módulo estará disponible en la siguiente etapa de desarrollo.";

            tarjeta.append(titulo, mensaje);
            adminContent.appendChild(tarjeta);

        }

    }

    document.querySelectorAll(".admin-nav button")
        .forEach(button => {

            button.addEventListener("click", () => {

                cambiarSeccion(button.dataset.section);

            });

        });

    // ========================================
    // RECUPERAR SESION EXISTENTE
    // ========================================

    async function comprobarSesion() {

        try {

            const { data, error } =
                await supabaseClient.auth.getUser();

            if (error || !data.user) {

                mostrarLogin();

                return;

            }

            const autorizado =
                await verificarAdministrador(data.user.id);

            if (autorizado) {

                await mostrarPanel(data.user);

            } else {

                await supabaseClient.auth.signOut({
                    scope: "local"
                });

                mostrarLogin();

                mostrarMensaje(
                    "Usuario no autorizado.",
                    true
                );

            }

        } catch (error) {

            mostrarLogin();

            mostrarMensaje(
                "No fue posible verificar la sesión.",
                true
            );

        }

    }

    await comprobarSesion();

});
