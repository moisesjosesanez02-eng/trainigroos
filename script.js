
// ========================================
// TRAINIGROOS - JAVASCRIPT PRINCIPAL
// VERSION 3.0 - CONTACTO Y REDES
// ========================================

document.addEventListener("DOMContentLoaded", async () => {

    const $ = id => document.getElementById(id);

    // ICONOS DE REDES SOCIALES

    const iconos = {

        whatsapp: `
            <path d="M20.5 3.5A11 11 0 0 0 3 16.3L1.5 22l5.8-1.5A11 11 0 0 0 20.5 3.5Z"
                fill="none" stroke="currentColor"
                stroke-width="1.8"/>
            <path d="M8 6.5c-.7 0-1.5.8-1.5 2.1 0 3.8 4.5 8.5 8.4 8.5 1.3 0 2.3-.8 2.3-1.7l-3-1.6-1.2 1.1c-1.9-.8-3.4-2.3-4.2-4.2l1-1.3-1.3-2.9Z"
                fill="currentColor"/>
        `,

        instagram: `
            <rect x="3" y="3" width="18" height="18"
                rx="5" fill="none"
                stroke="currentColor" stroke-width="2"/>
            <circle cx="12" cy="12" r="4"
                fill="none" stroke="currentColor"
                stroke-width="2"/>
            <circle cx="17.5" cy="6.5" r="1"
                fill="currentColor"/>
        `,

        facebook: `
            <path d="M14 21v-8h3l.5-3H14V8c0-1 .3-2 2-2h2V3h-3c-3 0-5 2-5 5v2H7v3h3v8Z"
                fill="currentColor"/>
        `,

        tiktok: `
            <path d="M14 3h3c0 3 2 5 5 5v3c-2 0-4-.8-5-2v7a6 6 0 1 1-6-6v3a3 3 0 1 0 3 3Z"
                fill="currentColor"/>
        `,

        youtube: `
            <rect x="2" y="5" width="20" height="14"
                rx="4" fill="none"
                stroke="currentColor" stroke-width="2"/>
            <path d="M10 8.5 16 12 10 15.5Z"
                fill="currentColor"/>
        `,

        correo: `
            <rect x="2" y="4" width="20" height="16"
                rx="3" fill="none"
                stroke="currentColor" stroke-width="2"/>
            <path d="m3 6 9 7 9-7"
                fill="none" stroke="currentColor"
                stroke-width="2"/>
        `
    };

    const nombres = {

        whatsapp: "WhatsApp",
        instagram: "Instagram",
        facebook: "Facebook",
        tiktok: "TikTok",
        youtube: "YouTube",
        correo: "Correo electrónico"

    };

    function crearIcono(tipo) {

        const svg = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "svg"
        );

        svg.setAttribute("viewBox", "0 0 24 24");

        svg.setAttribute("class", "social-icon");

        svg.setAttribute("aria-hidden", "true");

        svg.innerHTML = iconos[tipo] || "";

        return svg;
    }

    // ========================================
    // NAVEGACION
    // ========================================

    const navLinks =
        document.querySelectorAll(".nav-links a");

    function actualizarNavegacion() {

        const sections = Array.from(
            document.querySelectorAll("main section")
        ).filter(s => !s.hidden);

        const header =
            document.querySelector("header");

        const offset = header
            ? header.offsetHeight + 40
            : 120;

        let actual = "inicio";

        sections.forEach(section => {

            if (
                window.scrollY >=
                section.offsetTop - offset
            ) {

                actual = section.id;
            }
        });

        if (actual === "entrenador") {
            actual = "inicio";
        }

        if (
            window.scrollY + window.innerHeight >=
            document.documentElement.scrollHeight - 5
        ) {

            actual = "contacto";
        }

        navLinks.forEach(link => {

            const activo =
                link.getAttribute("href") === "#" + actual;

            link.classList.toggle("active", activo);

            if (activo) {

                link.setAttribute(
                    "aria-current",
                    "location"
                );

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
    // TEXTOS Y MARCA
    // ========================================

    function texto(id, valor) {

        const e = $(id);

        if (e) {

            e.textContent = valor ?? "";
        }
    }

    function actualizarMarca(nombre) {

        const marca = nombre || "TRAINIGROOS";

        texto("footer-marca", marca);

        texto(
            "copyright",
            "© " + new Date().getFullYear() +
            " " + marca +
            ". Todos los derechos reservados."
        );

        document.title =
            marca + " | Entrenamiento personalizado";

        const logo =
            document.querySelector(".logo img");

        if (logo) {

            logo.alt = marca;
        }
    }

    actualizarMarca("TRAINIGROOS");

    // ========================================
    // VALIDAR ENLACES
    // ========================================

    function enlaceSeguro(valor, dominios) {

        if (!valor) return null;

        try {

            const url = new URL(valor);

            if (
                url.protocol !== "https:" ||
                url.username ||
                url.password ||
                url.port
            ) {

                return null;
            }

            const host =
                url.hostname.toLowerCase();

            if (
                dominios &&
                !dominios.some(d =>
                    host === d ||
                    host.endsWith("." + d)
                )
            ) {

                return null;
            }

            return url.href;

        } catch {

            return null;
        }
    }

    function enlaceWhatsApp(valor) {

        if (!valor) return null;

        const numero = String(valor)
            .replace(/[\s()+-]/g, "");

        if (!/^[1-9][0-9]{7,14}$/.test(numero)) {

            return null;
        }

        return "https://wa.me/" + numero +
            "?text=" + encodeURIComponent(
                "Hola, quisiera conocer los servicios de TRAINIGROOS."
            );
    }

    function enlaceCorreo(valor) {

        if (!valor) return null;

        const email = String(valor).trim();

        if (
            !/^[A-Za-z0-9._+%-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/
                .test(email)
        ) {

            return null;
        }

        return "mailto:" + email;
    }

    // ========================================
    // CREAR BOTONES DE REDES
    // ========================================

    function crearEnlace(tipo, url, conTexto = false) {

        const a = document.createElement("a");

        a.href = url;

        a.className =
            (conTexto ? "contacto-link " : "social-link ") +
            tipo;

        a.setAttribute("aria-label", nombres[tipo]);

        a.title = nombres[tipo];

        if (tipo !== "correo") {

            a.target = "_blank";

            a.rel = "noopener noreferrer";
        }

        a.append(crearIcono(tipo));

        if (conTexto) {

            const span =
                document.createElement("span");

            span.textContent = nombres[tipo];

            a.append(span);
        }

        return a;
    }

    // ========================================
    // SINCRONIZAR REDES SOCIALES
    // ========================================

    function actualizarRedes(data) {

        const redes = {

            whatsapp: enlaceWhatsApp(
                data.whatsapp
            ),

            instagram: enlaceSeguro(
                data.instagram,
                ["instagram.com"]
            ),

            facebook: enlaceSeguro(
                data.facebook,
                ["facebook.com", "fb.com", "fb.me"]
            ),

            tiktok: enlaceSeguro(
                data.tiktok,
                ["tiktok.com"]
            ),

            youtube: enlaceSeguro(
                data.youtube,
                ["youtube.com", "youtu.be"]
            ),

            correo: enlaceCorreo(
                data.correo
            )

        };

        const activas =
            Object.entries(redes)
                .filter(([, url]) => Boolean(url));

        const hero = $("hero-redes");

        const footer = $("footer-redes");

        const contacto = $("contacto-redes");

        hero.replaceChildren();

        footer.replaceChildren();

        contacto.replaceChildren();

        activas.forEach(([tipo, url]) => {

            hero.append(
                crearEnlace(tipo, url)
            );

            footer.append(
                crearEnlace(tipo, url)
            );

            contacto.append(
                crearEnlace(tipo, url, true)
            );
        });

        $("hero-social").hidden =
            activas.length === 0;

        $("contacto-vacio").hidden =
            activas.length > 0;

        // WHATSAPP FLOTANTE

        const flotante =
            $("whatsapp-flotante");

        flotante.replaceChildren(
            crearIcono("whatsapp")
        );

        flotante.hidden =
            !redes.whatsapp;

        const botonContacto =
            $("hero-contacto");

        if (redes.whatsapp) {

            flotante.href = redes.whatsapp;

            botonContacto.href = redes.whatsapp;

            botonContacto.target = "_blank";

            botonContacto.rel = "noopener noreferrer";

            botonContacto.classList.add(
                "es-whatsapp"
            );

            botonContacto.replaceChildren(
                crearIcono("whatsapp"),
                document.createTextNode(" WHATSAPP")
            );

        } else {

            flotante.removeAttribute("href");

            botonContacto.href = "#contacto";

            botonContacto.removeAttribute("target");

            botonContacto.removeAttribute("rel");

            botonContacto.classList.remove(
                "es-whatsapp"
            );

            botonContacto.textContent =
                "CONTÁCTANOS";
        }
    }

    // ========================================
    // FOTOGRAFIA DE PORTADA
    // ========================================

    function actualizarPortada(valor) {

        const imagen = $("hero-imagen");

        const portada = $("inicio");

        const url = enlaceSeguro(valor);

        if (!url) {

            imagen.hidden = true;

            portada.classList.remove("con-imagen");

            imagen.removeAttribute("src");

            return;
        }

        imagen.onload = () => {

            imagen.hidden = false;

            portada.classList.add("con-imagen");

            actualizarNavegacion();
        };

        imagen.onerror = () => {

            imagen.hidden = true;

            portada.classList.remove("con-imagen");

            console.error(
                "No fue posible cargar la fotografía."
            );
        };

        if (
            imagen.getAttribute("src") === url &&
            imagen.complete &&
            imagen.naturalWidth > 0
        ) {

            imagen.onload();

        } else {

            imagen.src = url;
        }
    }

    // ========================================
    // INFORMACION DEL ENTRENADOR
    // ========================================

    function actualizarEntrenador(data) {

        texto(
            "entrenador-nombre",
            data.nombre_entrenador || "Tu entrenador"
        );

        texto(
            "entrenador-biografia",
            data.biografia || ""
        );

        $("entrenador").hidden =
            !data.nombre_entrenador &&
            !data.biografia;
    }

    // ========================================
    // CARGAR DATOS DE SUPABASE
    // ========================================

    let solicitud = 0;

    async function cargarContenido() {

        const actual = ++solicitud;

        if (typeof supabaseClient === "undefined") {

            console.error(
                "Supabase no está disponible."
            );

            return;
        }

        try {

            const { data, error } =
                await supabaseClient
                    .from("configuracion")
                    .select(`
                        nombre_marca,
                        eslogan,
                        descripcion,
                        texto_boton,
                        portada_url,
                        nombre_entrenador,
                        biografia,
                        whatsapp,
                        instagram,
                        facebook,
                        tiktok,
                        youtube,
                        correo
                    `)
                    .eq("id", 1)
                    .single();

            if (actual !== solicitud) return;

            if (error) throw error;

            actualizarMarca(data.nombre_marca);

            if (data.eslogan) {

                texto("hero-titulo", data.eslogan);
            }

            if (data.descripcion) {

                texto(
                    "hero-descripcion",
                    data.descripcion
                );

                const meta = document.querySelector(
                    'meta[name="description"]'
                );

                if (meta) {

                    meta.content = data.descripcion;
                }
            }

            if (data.texto_boton) {

                texto(
                    "hero-boton",
                    data.texto_boton
                );
            }

            actualizarPortada(data.portada_url);

            actualizarEntrenador(data);

            actualizarRedes(data);

            actualizarNavegacion();

            console.log(
                "TRAINIGROOS: contenido y redes actualizados."
            );

        } catch (error) {

            console.error(
                "Error al cargar TRAINIGROOS:",
                error.message
            );
        }
    }

    await cargarContenido();

    document.addEventListener(
        "visibilitychange",
        () => {

            if (
                document.visibilityState === "visible"
            ) {

                cargarContenido();
            }
        }
    );

});
