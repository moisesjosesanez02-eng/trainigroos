
// ========================================
// TRAINIGROOS - JAVASCRIPT PRINCIPAL
// VERSION 2.1 - SINCRONIZACION CON SUPABASE
// ========================================

document.addEventListener("DOMContentLoaded", async function () {

    const navLinks = document.querySelectorAll(".nav-links a");
    const sections = document.querySelectorAll("main section");

    // ========================================
    // NAVEGACION PRINCIPAL
    // ========================================

    function actualizarNavegacion() {

        let seccionActual = "inicio";

        const header = document.querySelector("header");

        const offset = header
            ? header.offsetHeight + 40
            : 120;

        sections.forEach(function (section) {

            if (window.scrollY >= section.offsetTop - offset) {

                seccionActual = section.id;

            }

        });

        if (
            sections.length &&
            window.scrollY + window.innerHeight >=
            document.documentElement.scrollHeight - 5
        ) {

            seccionActual = sections[sections.length - 1].id;

        }

        navLinks.forEach(function (link) {

            const activo =
                link.getAttribute("href") === "#" + seccionActual;

            link.classList.toggle("active", activo);

            if (activo) {

                link.setAttribute("aria-current", "location");

            } else {

                link.removeAttribute("aria-current");

            }

        });

    }

    window.addEventListener(
        "scroll",
        actualizarNavegacion,
        { passive: true }
    );

    actualizarNavegacion();

    // ========================================
    // ACTUALIZAR TEXTOS
    // ========================================

    function actualizarTexto(id, valor) {

        const elemento = document.getElementById(id);

        if (elemento && typeof valor === "string" && valor.trim()) {

            elemento.textContent = valor;

        }

    }

    // ========================================
    // ACTUALIZAR MARCA
    // ========================================

    function actualizarMarca(nombre) {

        const marca = nombre || "TRAINIGROOS";

        actualizarTexto("footer-marca", marca);

        actualizarTexto(
            "copyright",
            "© " + new Date().getFullYear() +
            " " + marca +
            ". Todos los derechos reservados."
        );

        document.title =
            marca + " | Entrenamiento personalizado";

        const logo = document.querySelector(".logo img");

        if (logo) {

            logo.alt = marca;

        }

    }

    actualizarMarca("TRAINIGROOS");

    // ========================================
    // CARGAR IMAGEN DE PORTADA
    // ========================================

    function actualizarPortada(portadaUrl) {

        const imagen = document.getElementById("hero-imagen");

        const portada = document.getElementById("inicio");

        if (!imagen || !portada) {

            console.error("No se encontró el contenedor de portada.");

            return;

        }

        if (!portadaUrl) {

            imagen.hidden = true;

            portada.classList.remove("con-imagen");

            return;

        }

        const url = new URL(
            portadaUrl,
            window.location.origin
        );

        if (url.protocol !== "https:") {

            console.error("Dirección de imagen no válida.");

            return;

        }

        imagen.onload = function () {

            imagen.hidden = false;

            portada.classList.add("con-imagen");

            actualizarNavegacion();

            console.log("Fotografía de portada cargada correctamente.");

        };

        imagen.onerror = function () {

            imagen.hidden = true;

            portada.classList.remove("con-imagen");

            console.error("No fue posible cargar la fotografía.");

        };

        imagen.src = url.href;

    }

    // ========================================
    // CARGAR CONFIGURACION DESDE SUPABASE
    // ========================================

    async function cargarInicio() {

        if (typeof supabaseClient === "undefined") {

            console.error("La conexión con Supabase no está disponible.");

            return;

        }

        try {

            const { data, error } = await supabaseClient
                .from("configuracion")
                .select(
                    "nombre_marca, eslogan, descripcion, texto_boton, portada_url"
                )
                .eq("id", 1)
                .single();

            if (error) {

                throw error;

            }

            if (!data) {

                console.error("No se encontró la configuración.");

                return;

            }

            actualizarMarca(data.nombre_marca);

            actualizarTexto(
                "hero-titulo",
                data.eslogan
            );

            actualizarTexto(
                "hero-descripcion",
                data.descripcion
            );

            actualizarTexto(
                "hero-boton",
                data.texto_boton
            );

            const metaDescripcion = document.querySelector(
                'meta[name="description"]'
            );

            if (metaDescripcion && data.descripcion) {

                metaDescripcion.content = data.descripcion;

            }

            actualizarPortada(data.portada_url);

            console.log(
                "TRAINIGROOS: contenido actualizado desde Supabase."
            );

        } catch (error) {

            console.error(
                "TRAINIGROOS: error al cargar contenido:",
                error.message,
                error.code
            );

        }

    }

    await cargarInicio();

    // ACTUALIZAR AL REGRESAR A LA PESTAÑA

    document.addEventListener("visibilitychange", function () {

        if (document.visibilityState === "visible") {

            cargarInicio();

        }

    });

});
