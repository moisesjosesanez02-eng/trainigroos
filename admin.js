
// ========================================
// TRAINIGROOS - PANEL ADMINISTRATIVO
// VERSION 2.0 - EDITOR DE INICIO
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

    let usuarioActual = null;
    let vistaActual = 0;

    // ========================================
    // COMPROBAR CONEXION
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
    // VERIFICAR ADMINISTRADOR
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

        usuarioActual = null;
        vistaActual++;

        adminPanel.hidden = true;
        loginScreen.hidden = false;

        loginButton.disabled = false;

        loginForm.reset();

        document.getElementById("admin-email")
            .textContent = "";

        adminContent.innerHTML = dashboardHTML;
    }

    async function mostrarPanel(user) {

        usuarioActual = user;

        loginScreen.hidden = true;
        adminPanel.hidden = false;

        document.getElementById("admin-email")
            .textContent = user.email || "Administrador";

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
                console.error("Error de autenticacion:", error.code);
                throw new Error(
                    "No fue posible iniciar sesión."
                );
            }

            const autorizado =
                await verificarAdministrador(data.user.id);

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

            if (error) throw error;

            mostrarLogin();

            mostrarMensaje(
                "Sesión cerrada correctamente."
            );

        } catch (error) {

            alert("No se pudo cerrar la sesión. Intenta nuevamente.");

        } finally {

            logoutButton.disabled = false;
        }
    });

    supabaseClient.auth.onAuthStateChange((event) => {

        if (event === "SIGNED_OUT") {
            mostrarLogin();
        }
    });

    // ========================================
    // DASHBOARD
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
    // SUBIR IMAGENES A SUPABASE
    // ========================================

    async function subirImagen(archivo, carpeta) {

        const formatos = {
            "image/jpeg": "jpg",
            "image/png": "png",
            "image/webp": "webp"
        };

        const extension = formatos[archivo.type];

        if (!extension) {
            throw new Error(
                "Selecciona una imagen JPG, PNG o WEBP."
            );
        }

        if (archivo.size > 10 * 1024 * 1024) {

            throw new Error(
                "La imagen no puede superar los 10 MB."
            );
        }

        const nombre =
            carpeta + "/" +
            crypto.randomUUID() + "." + extension;

        const { error } = await supabaseClient
            .storage
            .from("multimedia")
            .upload(nombre, archivo, {
                contentType: archivo.type,
                upsert: false
            });

        if (error) throw error;

        const { data } = supabaseClient
            .storage
            .from("multimedia")
            .getPublicUrl(nombre);

        return {
            url: data.publicUrl,
            ruta: nombre
        };
    }

    // ========================================
    // EDITOR DE INICIO
    // ========================================

    async function cargarInicio() {

        const vista = vistaActual;

        adminContent.innerHTML = `
            <section class="form-card">
                <h2>Cargando configuración...</h2>
            </section>
        `;

        const { data, error } = await supabaseClient
            .from("configuracion")
            .select("*")
            .eq("id", 1)
            .single();

        if (vista !== vistaActual || !usuarioActual) return;

        if (error) {

            adminContent.textContent =
                "No se pudo cargar la configuración.";

            console.error(error);

            return;
        }

        adminContent.innerHTML = `

            <section class="form-card">

                <h2>Información principal</h2>

                <form id="form-inicio">

                    <label for="nombre-marca">
                        Nombre de la marca
                    </label>

                    <input
                        type="text"
                        id="nombre-marca"
                        maxlength="100"
                        required>

                    <label for="eslogan">
                        Eslogan principal
                    </label>

                    <input
                        type="text"
                        id="eslogan"
                        maxlength="150"
                        required>

                    <label for="descripcion-inicio">
                        Descripción
                    </label>

                    <textarea
                        id="descripcion-inicio"
                        maxlength="2000"
                        required>
                    </textarea>

                    <label for="texto-boton">
                        Texto del botón principal
                    </label>

                    <input
                        type="text"
                        id="texto-boton"
                        maxlength="80"
                        required>

                    <h2>Imagen de portada</h2>

                    <img
                        id="portada-preview"
                        class="image-preview"
                        alt="Vista previa de la portada"
                        hidden>

                    <input
                        type="file"
                        id="archivo-portada"
                        accept="image/jpeg,image/png,image/webp">

                    <p style="color:#AAAAAA;font-size:12px;
                              margin-bottom:20px;">

                        Formatos: JPG, PNG y WEBP.
                        Tamaño máximo: 10 MB.

                    </p>

                    <button
                        type="submit"
                        class="btn-primary"
                        id="guardar-inicio">

                        Guardar cambios

                    </button>

                    <p id="mensaje-inicio"
                        role="status"
                        style="margin-top:15px;">
                    </p>

                </form>

            </section>

        `;

        document.getElementById("nombre-marca").value =
            data.nombre_marca || "";

        document.getElementById("eslogan").value =
            data.eslogan || "";

        document.getElementById("descripcion-inicio").value =
            data.descripcion || "";

        document.getElementById("texto-boton").value =
            data.texto_boton || "";

        const preview =
            document.getElementById("portada-preview");

        let portadaActual = data.portada_url;
        let previewTemporal = null;

        if (portadaActual) {

            preview.src = portadaActual;
            preview.hidden = false;
        }

        const archivoPortada =
            document.getElementById("archivo-portada");

        // VISTA PREVIA DE LA IMAGEN

        archivoPortada.addEventListener("change", () => {

            if (previewTemporal) {
                URL.revokeObjectURL(previewTemporal);
                previewTemporal = null;
            }

            const archivo = archivoPortada.files[0];

            if (!archivo) {

                preview.hidden = !portadaActual;

                if (portadaActual) {
                    preview.src = portadaActual;
                }

                return;
            }

            previewTemporal = URL.createObjectURL(archivo);

            preview.src = previewTemporal;
            preview.hidden = false;
        });

        // GUARDAR CONFIGURACION

        document.getElementById("form-inicio")
            .addEventListener("submit", async (event) => {

                event.preventDefault();

                const boton =
                    document.getElementById("guardar-inicio");

                const mensaje =
                    document.getElementById("mensaje-inicio");

                const cambios = {

                    nombre_marca: document
                        .getElementById("nombre-marca")
                        .value.trim(),

                    eslogan: document
                        .getElementById("eslogan")
                        .value.trim(),

                    descripcion: document
                        .getElementById("descripcion-inicio")
                        .value.trim(),

                    texto_boton: document
                        .getElementById("texto-boton")
                        .value.trim(),

                    portada_url: portadaActual
                };

                const archivo = archivoPortada.files[0];

                let imagenSubida = null;
                let guardado = false;

                boton.disabled = true;
                boton.textContent = "Guardando...";

                mensaje.textContent = "";

                try {

                    if (!usuarioActual) {
                        throw new Error("Inicia sesión nuevamente.");
                    }

                    if (
                        !cambios.nombre_marca ||
                        !cambios.eslogan ||
                        !cambios.descripcion ||
                        !cambios.texto_boton
                    ) {
                        throw new Error(
                            "Completa todos los campos de texto."
                        );
                    }

                    if (archivo) {

                        imagenSubida = await subirImagen(
                            archivo,
                            "portadas"
                        );

                        cambios.portada_url = imagenSubida.url;
                    }

                    const { error } = await supabaseClient
                        .from("configuracion")
                        .update(cambios)
                        .eq("id", 1)
                        .select("id")
                        .single();

                    if (error) throw error;

                    guardado = true;

                    portadaActual = cambios.portada_url;

                    archivoPortada.value = "";

                    if (previewTemporal) {
                        URL.revokeObjectURL(previewTemporal);
                        previewTemporal = null;
                    }

                    if (portadaActual) {

                        preview.src = portadaActual;
                        preview.hidden = false;
                    }

                    mensaje.textContent =
                        "Cambios guardados correctamente.";

                    mensaje.className = "message-success";

                } catch (error) {

                    console.error(error);

                    if (imagenSubida && !guardado) {

                        const limpieza = await supabaseClient
                            .storage
                            .from("multimedia")
                            .remove([imagenSubida.ruta]);

                        if (limpieza.error) {
                            console.error(limpieza.error);
                        }
                    }

                    mensaje.textContent =
                        "Error al guardar: " + error.message;

                    mensaje.className = "message-error";

                } finally {

                    boton.disabled = false;
                    boton.textContent = "Guardar cambios";
                }
            });
    }

    // ========================================
    // NAVEGACION DEL ADMINISTRADOR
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

        if (adminPanel.hidden || !usuarioActual) return;

        vistaActual++;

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

        } else if (seccion === "inicio") {

            await cargarInicio();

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

                cambiarSeccion(button.dataset.section)
                    .catch(console.error);
            });
        });

    // ========================================
    // RECUPERAR SESION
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
