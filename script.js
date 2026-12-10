
// ========================================
// ======================================================
// TRAINIGROOS - JAVASCRIPT PRINCIPAL
// VERSION 3.0 - CONTACTO Y REDES
// ========================================
// VERSION 4.0 - TESTIMONIOS, ANTES/DESPUES Y VIDEOS
// ======================================================

document.addEventListener("DOMContentLoaded", async () => {

    const $ = id => document.getElementById(id);

    const db = typeof supabaseClient !== "undefined"
        ? supabaseClient
        : null;

    // ==================================================
    // ESTILOS DE CONTENIDO
    // ==================================================

    const estilos = document.createElement("style");

    estilos.textContent = `
        .testimonios-container,
        .servicios-container,
        .pagos-container {
            display: grid;
            grid-template-columns: repeat(
                auto-fit,
                minmax(280px, 1fr)
            );
            gap: 28px;
            width: 100%;
            margin-top: 40px;
        }

        .testimonio-card,
        .servicio-card,
        .pago-card {
            background: #15191b;
            border: 1px solid rgba(0,190,230,.18);
            border-radius: 14px;
            padding: 24px;
            overflow: hidden;
            text-align: left;
        }

        .testimonio-card h3,
        .servicio-card h3,
        .pago-card h3 {
            color: #fff;
            margin-bottom: 12px;
        }

        .testimonio-card p,
        .servicio-card p,
        .pago-card p {
            color: #c5cbd0;
            line-height: 1.7;
        }

        .testimonio-estrellas {
            color: #ffc107;
            font-size: 20px;
            margin: 12px 0;
            letter-spacing: 3px;
        }

        .comparacion-imagenes {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;
            margin: 20px 0;
        }

        .comparacion-imagenes figure {
            margin: 0;
            min-width: 0;
        }

        .comparacion-imagenes img,
        .testimonio-foto {
            width: 100%;
            height: 240px;
            object-fit: cover;
            border-radius: 9px;
            display: block;
        }

        .comparacion-imagenes figcaption {
            text-align: center;
            color: #00bce6;
            font-weight: bold;
            padding: 10px 0;
        }

        .testimonio-video {
            width: 100%;
            aspect-ratio: 16 / 9;
            margin-top: 18px;
            border: 0;
            border-radius: 10px;
        }

        .testimonio-video video {
            width: 100%;
            height: 100%;
            object-fit: contain;
        }

        .testimonio-video-enlace,
        .servicio-enlace {
            display: inline-block;
            margin-top: 15px;
            padding: 12px 18px;
            background: #00bce6;
            color: #071014;
            text-decoration: none;
            border-radius: 7px;
            font-weight: bold;
        }

        .testimonio-datos {
            color: #00bce6 !important;
            font-size: 13px;
            margin-top: 12px;
        }

        .contenido-vacio {
            color: #aaa;
            text-align: center;
            grid-column: 1 / -1;
            padding: 25px;
        }

        @media (max-width: 600px) {
            .comparacion-imagenes img {
                height: 170px;
            }

            .testimonio-card,
            .servicio-card,
            .pago-card {
                padding: 16px;
            }
        }
    `;

    document.head.append(estilos);

    // ==================================================
    // FUNCIONES GENERALES
    // ==================================================

    function texto(id, valor) {
        const elemento = $(id);

        if (elemento) {
            elemento.textContent = valor ?? "";
        }
    }

    function elemento(tag, contenido, clase) {
        const e = document.createElement(tag);

        if (contenido !== undefined) {
            e.textContent = contenido;
        }

        if (clase) {
            e.className = clase;
        }

        return e;
    }

    function urlSegura(valor) {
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

            return url.href;

        } catch {
            return null;
        }
    }

    // ==================================================
    // ICONOS DE REDES SOCIALES
    // ==================================================

    const iconos = {

        whatsapp: `
            <path d="M20.5 3.5A11 11 0 0 0 3 16.3L1.5 22l5.8-1.5A11 11 0 0 0 20.5 3.5Z"
                fill="none" stroke="currentColor"
                stroke-width="1.8"/>
            fill="none" stroke="currentColor" stroke-width="1.8"/>
            <path d="M8 6.5c-.7 0-1.5.8-1.5 2.1 0 3.8 4.5 8.5 8.4 8.5 1.3 0 2.3-.8 2.3-1.7l-3-1.6-1.2 1.1c-1.9-.8-3.4-2.3-4.2-4.2l1-1.3-1.3-2.9Z"
                fill="currentColor"/>
            fill="currentColor"/>
        `,

        instagram: `
            <rect x="3" y="3" width="18" height="18"
                rx="5" fill="none"
                stroke="currentColor" stroke-width="2"/>
            rx="5" fill="none" stroke="currentColor" stroke-width="2"/>
            <circle cx="12" cy="12" r="4"
                fill="none" stroke="currentColor"
                stroke-width="2"/>
            <circle cx="17.5" cy="6.5" r="1"
                fill="currentColor"/>
            fill="none" stroke="currentColor" stroke-width="2"/>
            <circle cx="17.5" cy="6.5" r="1" fill="currentColor"/>
        `,

        facebook: `
            <path d="M14 21v-8h3l.5-3H14V8c0-1 .3-2 2-2h2V3h-3c-3 0-5 2-5 5v2H7v3h3v8Z"
                fill="currentColor"/>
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
            fill="currentColor"/>
        `,

        correo: `
            <rect x="2" y="4" width="20" height="16"
                rx="3" fill="none"
                stroke="currentColor" stroke-width="2"/>
            rx="3" fill="none" stroke="currentColor" stroke-width="2"/>
            <path d="m3 6 9 7 9-7"
                fill="none" stroke="currentColor"
                stroke-width="2"/>
            fill="none" stroke="currentColor" stroke-width="2"/>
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
@@ -78,31 +249,29 @@ document.addEventListener("DOMContentLoaded", async () => {
        );

        svg.setAttribute("viewBox", "0 0 24 24");

        svg.setAttribute("class", "social-icon");

        svg.setAttribute("aria-hidden", "true");

        svg.innerHTML = iconos[tipo] || "";

        return svg;
    }

    // ========================================
    // ==================================================
    // NAVEGACION
    // ========================================
    // ==================================================

    const navLinks =
        document.querySelectorAll(".nav-links a");
    const navLinks = document.querySelectorAll(
        ".nav-links a"
    );

    function actualizarNavegacion() {

        const sections = Array.from(
            document.querySelectorAll("main section")
        ).filter(s => !s.hidden);

        const header =
            document.querySelector("header");
        const header = document.querySelector("header");

        const offset = header
            ? header.offsetHeight + 40
@@ -116,7 +285,6 @@ document.addEventListener("DOMContentLoaded", async () => {
                window.scrollY >=
                section.offsetTop - offset
            ) {

                actual = section.id;
            }
        });
@@ -129,7 +297,6 @@ document.addEventListener("DOMContentLoaded", async () => {
            window.scrollY + window.innerHeight >=
            document.documentElement.scrollHeight - 5
        ) {

            actual = "contacto";
        }

@@ -141,14 +308,8 @@ document.addEventListener("DOMContentLoaded", async () => {
            link.classList.toggle("active", activo);

            if (activo) {

                link.setAttribute(
                    "aria-current",
                    "location"
                );

                link.setAttribute("aria-current", "location");
            } else {

                link.removeAttribute("aria-current");
            }
        });
@@ -160,21 +321,9 @@ document.addEventListener("DOMContentLoaded", async () => {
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
    // ==================================================
    // MARCA
    // ==================================================

    function actualizarMarca(nombre) {

@@ -192,59 +341,37 @@ document.addEventListener("DOMContentLoaded", async () => {
        document.title =
            marca + " | Entrenamiento personalizado";

        const logo =
            document.querySelector(".logo img");
        const logo = document.querySelector(".logo img");

        if (logo) {

            logo.alt = marca;
        }
    }

    actualizarMarca("TRAINIGROOS");

    // ========================================
    // VALIDAR ENLACES
    // ========================================
    // ==================================================
    // ENLACES DE CONTACTO
    // ==================================================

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
        const url = urlSegura(valor);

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
        if (!url) return null;

        } catch {
        const host = new URL(url).hostname.toLowerCase();

        if (
            dominios &&
            !dominios.some(d =>
                host === d || host.endsWith("." + d)
            )
        ) {
            return null;
        }

        return url;
    }

    function enlaceWhatsApp(valor) {
@@ -255,7 +382,6 @@ document.addEventListener("DOMContentLoaded", async () => {
            .replace(/[\s()+-]/g, "");

        if (!/^[1-9][0-9]{7,14}$/.test(numero)) {

            return null;
        }

@@ -272,20 +398,14 @@ document.addEventListener("DOMContentLoaded", async () => {
        const email = String(valor).trim();

        if (
            !/^[A-Za-z0-9._+%-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/
                .test(email)
            !/^[A-Za-z0-9._+%-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email)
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
@@ -297,42 +417,30 @@ document.addEventListener("DOMContentLoaded", async () => {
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
            const span = elemento("span", nombres[tipo]);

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
            whatsapp: enlaceWhatsApp(data.whatsapp),

            instagram: enlaceSeguro(
                data.instagram,
@@ -349,134 +457,111 @@ document.addEventListener("DOMContentLoaded", async () => {
                ["tiktok.com"]
            ),

            youtube: enlaceSeguro(
                data.youtube,
                ["youtube.com", "youtu.be"]
            ),

            correo: enlaceCorreo(
                data.correo
            )
            correo: enlaceCorreo(data.correo)

        };

        const activas =
            Object.entries(redes)
                .filter(([, url]) => Boolean(url));
        const activas = Object.entries(redes)
            .filter(([, url]) => Boolean(url));

        const hero = $("hero-redes");

        const footer = $("footer-redes");

        const contacto = $("contacto-redes");

        hero.replaceChildren();

        footer.replaceChildren();

        contacto.replaceChildren();
        if (hero) hero.replaceChildren();
        if (footer) footer.replaceChildren();
        if (contacto) contacto.replaceChildren();

        activas.forEach(([tipo, url]) => {

            hero.append(
                crearEnlace(tipo, url)
            );

            footer.append(
                crearEnlace(tipo, url)
            );
            if (hero) hero.append(crearEnlace(tipo, url));
            if (footer) footer.append(crearEnlace(tipo, url));

            contacto.append(
                crearEnlace(tipo, url, true)
            );
            if (contacto) {
                contacto.append(crearEnlace(tipo, url, true));
            }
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
        if ($("hero-social")) {
            $("hero-social").hidden = activas.length === 0;
        }

        const botonContacto =
            $("hero-contacto");
        if ($("contacto-vacio")) {
            $("contacto-vacio").hidden = activas.length > 0;
        }

        if (redes.whatsapp) {
        const flotante = $("whatsapp-flotante");

            flotante.href = redes.whatsapp;
        if (flotante) {

            botonContacto.href = redes.whatsapp;
            if (redes.whatsapp) {

            botonContacto.target = "_blank";
                flotante.replaceChildren(
                    crearIcono("whatsapp")
                );

            botonContacto.rel = "noopener noreferrer";
                flotante.href = redes.whatsapp;
                flotante.hidden = false;

            botonContacto.classList.add(
                "es-whatsapp"
            );
            } else {

            botonContacto.replaceChildren(
                crearIcono("whatsapp"),
                document.createTextNode(" WHATSAPP")
            );
                flotante.hidden = true;
                flotante.removeAttribute("href");
            }
        }

        } else {
        const botonContacto = $("hero-contacto");

            flotante.removeAttribute("href");
        if (botonContacto) {

            botonContacto.href = "#contacto";
            if (redes.whatsapp) {

            botonContacto.removeAttribute("target");
                botonContacto.href = redes.whatsapp;
                botonContacto.target = "_blank";
                botonContacto.rel = "noopener noreferrer";
                botonContacto.classList.add("es-whatsapp");

            botonContacto.removeAttribute("rel");
                botonContacto.replaceChildren(
                    crearIcono("whatsapp"),
                    document.createTextNode(" WHATSAPP")
                );

            botonContacto.classList.remove(
                "es-whatsapp"
            );
            } else {

            botonContacto.textContent =
                "CONTÁCTANOS";
                botonContacto.href = "#contacto";
                botonContacto.removeAttribute("target");
                botonContacto.removeAttribute("rel");
                botonContacto.classList.remove("es-whatsapp");
                botonContacto.textContent = "CONTÁCTANOS";
            }
        }
    }

    // ========================================
    // FOTOGRAFIA DE PORTADA
    // ========================================
    // ==================================================
    // PORTADA
    // ==================================================

    function actualizarPortada(valor) {

        const imagen = $("hero-imagen");

        const portada = $("inicio");

        const url = enlaceSeguro(valor);
        if (!imagen || !portada) return;

        const url = urlSegura(valor);

        if (!url) {

            imagen.hidden = true;

            portada.classList.remove("con-imagen");

            imagen.removeAttribute("src");
            portada.classList.remove("con-imagen");

            return;
        }

        imagen.onload = () => {

            imagen.hidden = false;

            portada.classList.add("con-imagen");

            actualizarNavegacion();
@@ -485,31 +570,17 @@ document.addEventListener("DOMContentLoaded", async () => {
        imagen.onerror = () => {

            imagen.hidden = true;

            portada.classList.remove("con-imagen");

            console.error(
                "No fue posible cargar la fotografía."
            );
            console.error("No fue posible cargar la portada.");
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
        imagen.src = url;
    }

    // ========================================
    // INFORMACION DEL ENTRENADOR
    // ========================================
    // ==================================================
    // ENTRENADOR
    // ==================================================

    function actualizarEntrenador(data) {

@@ -523,61 +594,600 @@ document.addEventListener("DOMContentLoaded", async () => {
            data.biografia || ""
        );

        $("entrenador").hidden =
            !data.nombre_entrenador &&
            !data.biografia;
        if ($("entrenador")) {

            $("entrenador").hidden =
                !data.nombre_entrenador &&
                !data.biografia;
        }
    }

    // ==================================================
    // TESTIMONIOS
    // ==================================================

    function insertarImagen(contenedor, url, descripcion, clase) {

        const segura = urlSegura(url);

        if (!segura) return;

        const img = document.createElement("img");

        img.src = segura;
        img.alt = descripcion;
        img.loading = "lazy";
        img.className = clase || "";

        contenedor.append(img);
    }

    // ========================================
    // CARGAR DATOS DE SUPABASE
    // ========================================
    function crearVideo(url) {

    let solicitud = 0;
        const segura = urlSegura(url);

    async function cargarContenido() {
        if (!segura) return null;

        const actual = ++solicitud;
        const original = new URL(segura);
        let embed = null;

        if (typeof supabaseClient === "undefined") {
        if (
            original.hostname === "youtu.be" ||
            original.hostname.endsWith("youtube.com")
        ) {

            let id = "";

            if (original.hostname === "youtu.be") {
                id = original.pathname.split("/").filter(Boolean)[0] || "";
            } else if (original.pathname === "/watch") {
                id = original.searchParams.get("v") || "";
            } else {
                const partes = original.pathname.split("/").filter(Boolean);

                if (["embed", "shorts", "live"].includes(partes[0])) {
                    id = partes[1] || "";
                }
            }

            if (/^[A-Za-z0-9_-]{11}$/.test(id)) {
                embed = "https://www.youtube-nocookie.com/embed/" + id;
            }

        } else if (
            original.hostname === "vimeo.com" ||
            original.hostname === "www.vimeo.com"
        ) {

            const id = original.pathname.split("/").filter(Boolean).pop();

            if (/^[0-9]+$/.test(id || "")) {
                embed = "https://player.vimeo.com/video/" + id;
            }
        }

        if (embed) {

            const iframe = document.createElement("iframe");

            iframe.src = embed;
            iframe.className = "testimonio-video";
            iframe.title = "Video testimonial";
            iframe.loading = "lazy";
            iframe.allow =
                "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
            iframe.allowFullscreen = true;
            iframe.referrerPolicy = "strict-origin-when-cross-origin";

            return iframe;
        }

        if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(original.pathname + original.search)) {

            const video = document.createElement("video");

            video.src = segura;
            video.controls = true;
            video.preload = "metadata";
            video.className = "testimonio-video";

            return video;
        }

        const a = elemento(
            "a",
            "Ver video testimonial",
            "testimonio-video-enlace"
        );

        a.href = segura;
        a.target = "_blank";
        a.rel = "noopener noreferrer";

        return a;
    }

    function mostrarTestimonio(datos) {

        const card = elemento(
            "article",
            undefined,
            "testimonio-card"
        );

        // NOMBRE

        card.append(
            elemento("h3", datos.nombre || "Cliente")
        );

        // CALIFICACION

        const calificacion = Math.min(
            5,
            Math.max(0, Number(datos.calificacion) || 0)
        );

        if (calificacion > 0) {

            const estrellas = elemento(
                "div",
                "★".repeat(calificacion) +
                "☆".repeat(5 - calificacion),
                "testimonio-estrellas"
            );

            estrellas.setAttribute(
                "aria-label",
                calificacion + " de 5 estrellas"
            );

            card.append(estrellas);
        }

        // OBJETIVO Y DURACION

        const datosCliente = [];

        if (datos.objetivo) {
            datosCliente.push("Objetivo: " + datos.objetivo);
        }

        if (datos.duracion) {
            datosCliente.push("Duración: " + datos.duracion);
        }

        if (datosCliente.length) {

            card.append(
                elemento(
                    "p",
                    datosCliente.join(" | "),
                    "testimonio-datos"
                )
            );
        }

        // ANTES Y DESPUES

        const antes = urlSegura(datos.imagen_antes_url);
        const despues = urlSegura(datos.imagen_despues_url);

        if (antes || despues) {

            const comparacion = elemento(
                "div",
                undefined,
                "comparacion-imagenes"
            );

            if (antes) {

                const figura = document.createElement("figure");

                insertarImagen(
                    figura,
                    antes,
                    "Fotografía del antes de " + datos.nombre
                );

                figura.append(
                    elemento("figcaption", "ANTES")
                );

                comparacion.append(figura);
            }

            if (despues) {

                const figura = document.createElement("figure");

                insertarImagen(
                    figura,
                    despues,
                    "Fotografía del después de " + datos.nombre
                );

                figura.append(
                    elemento("figcaption", "DESPUÉS")
                );

                comparacion.append(figura);
            }

            card.append(comparacion);

        } else if (datos.imagen_url) {

            // COMPATIBILIDAD CON FOTOGRAFIAS ANTERIORES

            insertarImagen(
                card,
                datos.imagen_url,
                "Fotografía de " + datos.nombre,
                "testimonio-foto"
            );
        }

        // EXPERIENCIA DEL CLIENTE

        if (datos.comentario) {

            card.append(
                elemento("p", datos.comentario)
            );
        }

        // VIDEO

        if (datos.video_url) {

            const video = crearVideo(datos.video_url);

            if (video) {

                const contenedor = elemento(
                    "div",
                    undefined,
                    "testimonio-video-contenedor"
                );

                contenedor.append(video);
                card.append(contenedor);
            }
        }

        return card;
    }

    async function cargarTestimonios() {

        const contenedor = document.querySelector(
            ".testimonios-container"
        );

        if (!contenedor || !db) return;

        try {

            const { data, error } = await db
                .from("testimonios")
                .select("*")
                .eq("activo", true)
                .order("orden", { ascending: true });

            if (error) throw error;

            contenedor.replaceChildren();

            if (!data || data.length === 0) {

                contenedor.append(
                    elemento(
                        "p",
                        "Próximamente compartiremos las experiencias de nuestros clientes.",
                        "contenido-vacio"
                    )
                );

                return;
            }

            data.forEach(testimonio => {

                contenedor.append(
                    mostrarTestimonio(testimonio)
                );
            });

            actualizarNavegacion();

            console.log(
                "TRAINIGROOS: testimonios cargados:",
                data.length
            );

        } catch (error) {

            console.error(
                "Supabase no está disponible."
                "Error cargando testimonios:",
                error.message
            );

            contenedor.replaceChildren(
                elemento(
                    "p",
                    "No fue posible cargar los testimonios. Intenta nuevamente más tarde.",
                    "contenido-vacio"
                )
            );
        }
    }

    // ==================================================
    // SERVICIOS
    // ==================================================

    async function cargarServicios() {

        const contenedor = document.querySelector(
            ".servicios-container"
        );

        if (!contenedor || !db) return;

        try {

            const { data, error } = await db
                .from("servicios")
                .select("*")
                .eq("activo", true)
                .order("orden", { ascending: true });

            if (error) throw error;

            contenedor.replaceChildren();

            if (!data || data.length === 0) {

                contenedor.append(
                    elemento(
                        "p",
                        "Próximamente conocerás nuestros servicios.",
                        "contenido-vacio"
                    )
                );

                return;
            }

            data.forEach(servicio => {

                const card = elemento(
                    "article",
                    undefined,
                    "servicio-card"
                );

                card.append(
                    elemento("h3", servicio.nombre)
                );

                if (servicio.imagen_url) {

                    insertarImagen(
                        card,
                        servicio.imagen_url,
                        servicio.nombre,
                        "testimonio-foto"
                    );
                }

                if (servicio.descripcion) {

                    card.append(
                        elemento("p", servicio.descripcion)
                    );
                }

                if (servicio.modalidad) {

                    card.append(
                        elemento("p", "Modalidad: " + servicio.modalidad)
                    );
                }

                if (servicio.duracion) {

                    card.append(
                        elemento("p", "Duración: " + servicio.duracion)
                    );
                }

                if (servicio.precio !== null && servicio.precio !== undefined) {

                    const precio = Number(servicio.precio);

                    if (Number.isFinite(precio)) {

                        card.append(
                            elemento(
                                "p",
                                "Precio: " +
                                precio.toLocaleString("es-CO") +
                                " " + (servicio.moneda || "COP")
                            )
                        );
                    }
                }

                const enlace = urlSegura(servicio.enlace_pago);

                if (enlace) {

                    const a = elemento(
                        "a",
                        "Contratar servicio",
                        "servicio-enlace"
                    );

                    a.href = enlace;
                    a.target = "_blank";
                    a.rel = "noopener noreferrer";

                    card.append(a);
                }

                contenedor.append(card);
            });

            actualizarNavegacion();

        } catch (error) {

            console.error(
                "Error cargando servicios:",
                error.message
            );
        }
    }

    // ==================================================
    // PAGOS
    // ==================================================

    async function cargarPagos() {

        const contenedor = document.querySelector(
            ".pagos-container"
        );

        if (!contenedor || !db) return;

        try {

            const { data, error } = await db
                .from("pagos")
                .select("*")
                .eq("activo", true)
                .order("orden", { ascending: true });

            if (error) throw error;

            contenedor.replaceChildren();

            if (!data || data.length === 0) {

                contenedor.append(
                    elemento(
                        "p",
                        "Próximamente estarán disponibles nuestros medios de pago.",
                        "contenido-vacio"
                    )
                );

                return;
            }

            data.forEach(pago => {

                const card = elemento(
                    "article",
                    undefined,
                    "pago-card"
                );

                card.append(
                    elemento("h3", pago.nombre)
                );

                if (pago.imagen_url) {

                    insertarImagen(
                        card,
                        pago.imagen_url,
                        pago.nombre,
                        "testimonio-foto"
                    );
                }

                if (pago.descripcion) {

                    card.append(
                        elemento("p", pago.descripcion)
                    );
                }

                const enlace = urlSegura(pago.enlace);

                if (enlace) {

                    const a = elemento(
                        "a",
                        "Realizar pago",
                        "servicio-enlace"
                    );

                    a.href = enlace;
                    a.target = "_blank";
                    a.rel = "noopener noreferrer";

                    card.append(a);
                }

                contenedor.append(card);
            });

            actualizarNavegacion();

        } catch (error) {

            console.error(
                "Error cargando pagos:",
                error.message
            );
        }
    }

    // ==================================================
    // CARGAR CONFIGURACION GENERAL
    // ==================================================

    async function cargarContenido() {

        if (!db) {

            console.error("Supabase no está disponible.");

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
            const { data, error } = await db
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
                    correo
                `)
                .eq("id", 1)
                .single();

            if (error) throw error;

            actualizarMarca(data.nombre_marca);

            if (data.eslogan) {

                texto("hero-titulo", data.eslogan);
            }

@@ -593,7 +1203,6 @@ document.addEventListener("DOMContentLoaded", async () => {
                );

                if (meta) {

                    meta.content = data.descripcion;
                }
            }
@@ -615,31 +1224,60 @@ document.addEventListener("DOMContentLoaded", async () => {
            actualizarNavegacion();

            console.log(
                "TRAINIGROOS: contenido y redes actualizados."
                "TRAINIGROOS: configuración cargada."
            );

        } catch (error) {

            console.error(
                "Error al cargar TRAINIGROOS:",
                "Error cargando configuración:",
                error.message
            );
        }
    }

    await cargarContenido();
    // ==================================================
    // EJECUTAR CARGA DE TODOS LOS MODULOS
    // ==================================================

    await Promise.allSettled([

        cargarContenido(),

        cargarTestimonios(),

        cargarServicios(),

        cargarPagos()

    ]);

    actualizarNavegacion();

    // ==================================================
    // ACTUALIZAR AL REGRESAR A LA PAGINA
    // ==================================================

    document.addEventListener(
        "visibilitychange",
        () => {

            if (
                document.visibilityState === "visible"
            ) {
            if (document.visibilityState === "visible") {

                cargarContenido();
                cargarTestimonios();
                cargarServicios();
                cargarPagos();
            }
        }
    );

    // ==================================================
    // FIN DEL SISTEMA PRINCIPAL
    // ==================================================

    console.log(
        "TRAINIGROOS VERSION 4.0 INICIADO CORRECTAMENTE."
    );

});
