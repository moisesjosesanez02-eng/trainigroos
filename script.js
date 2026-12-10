
// ======================================================
// TRAINIGROOS - JAVASCRIPT PRINCIPAL
// VERSION 4.1 - TESTIMONIOS, ANTES/DESPUES, VIDEOS Y GMAIL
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
            fill="none" stroke="currentColor" stroke-width="1.8"/>
            <path d="M8 6.5c-.7 0-1.5.8-1.5 2.1 0 3.8 4.5 8.5 8.4 8.5 1.3 0 2.3-.8 2.3-1.7l-3-1.6-1.2 1.1c-1.9-.8-3.4-2.3-4.2-4.2l1-1.3-1.3-2.9Z"
            fill="currentColor"/>
        `,

        instagram: `
            <rect x="3" y="3" width="18" height="18"
            rx="5" fill="none" stroke="currentColor" stroke-width="2"/>
            <circle cx="12" cy="12" r="4"
            fill="none" stroke="currentColor" stroke-width="2"/>
            <circle cx="17.5" cy="6.5" r="1" fill="currentColor"/>
        `,

        facebook: `
            <path d="M14 21v-8h3l.5-3H14V8c0-1 .3-2 2-2h2V3h-3c-3 0-5 2-5 5v2H7v3h3v8Z"
            fill="currentColor"/>
        `,

        tiktok: `
            <path d="M14 3h3c0 3 2 5 5 5v3c-2 0-4-.8-5-2v7a6 6 0 1 1-6-6v3a3 3 0 1 0 3 3Z"
            fill="currentColor"/>
        `,

        correo: `
            <rect x="2" y="4" width="20" height="16"
            rx="3" fill="none" stroke="currentColor" stroke-width="2"/>
            <path d="m3 6 9 7 9-7"
            fill="none" stroke="currentColor" stroke-width="2"/>
        `
    };

    const nombres = {
        whatsapp: "WhatsApp",
        instagram: "Instagram",
        facebook: "Facebook",
        tiktok: "TikTok",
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

    // ==================================================
    // NAVEGACION
    // ==================================================

    const navLinks = document.querySelectorAll(
        ".nav-links a"
    );

    function actualizarNavegacion() {

        const sections = Array.from(
            document.querySelectorAll("main section")
        ).filter(s => !s.hidden);

        const header = document.querySelector("header");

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

    // ==================================================
    // MARCA
    // ==================================================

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

        const logo = document.querySelector(".logo img");

        if (logo) {
            logo.alt = marca;
        }
    }

    actualizarMarca("TRAINIGROOS");

    // ==================================================
    // ENLACES DE CONTACTO
    // ==================================================

    function enlaceSeguro(valor, dominios) {

        const url = urlSegura(valor);

        if (!url) return null;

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

    // CORREO: GMAIL CON DESTINATARIO, ASUNTO Y MENSAJE

    function enlaceCorreo(valor) {

        if (!valor) return null;

        const email = String(valor).trim();

        if (
            !/^[A-Za-z0-9._+%-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email)
        ) {
            return null;
        }

        const asunto = encodeURIComponent(
            "Consulta sobre entrenamiento personalizado TRAINIGROOS"
        );

        const mensaje = encodeURIComponent(
            "Hola, quisiera recibir información sobre sus servicios de entrenamiento."
        );

        return "https://mail.google.com/mail/u/0/?view=cm&fs=1&to=" +
            encodeURIComponent(email) +
            "&su=" + asunto +
            "&body=" + mensaje;
    }

    function crearEnlace(tipo, url, conTexto = false) {

        const a = document.createElement("a");

        a.href = url;

        a.className =
            (conTexto ? "contacto-link " : "social-link ") +
            tipo;

        a.setAttribute("aria-label", nombres[tipo]);
        a.title = nombres[tipo];

        // Gmail y las demás redes se abren en pestaña nueva.
        a.target = "_blank";
        a.rel = "noopener noreferrer";

        a.append(crearIcono(tipo));

        if (conTexto) {

            const span = elemento("span", nombres[tipo]);

            a.append(span);
        }

        return a;
    }

    function actualizarRedes(data) {

        const redes = {

            whatsapp: enlaceWhatsApp(data.whatsapp),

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

            correo: enlaceCorreo(data.correo)

        };

        const activas = Object.entries(redes)
            .filter(([, url]) => Boolean(url));

        const hero = $("hero-redes");
        const footer = $("footer-redes");
        const contacto = $("contacto-redes");

        if (hero) hero.replaceChildren();
        if (footer) footer.replaceChildren();
        if (contacto) contacto.replaceChildren();

        activas.forEach(([tipo, url]) => {

            if (hero) hero.append(crearEnlace(tipo, url));
            if (footer) footer.append(crearEnlace(tipo, url));

            if (contacto) {
                contacto.append(crearEnlace(tipo, url, true));
            }
        });

        if ($("hero-social")) {
            $("hero-social").hidden = activas.length === 0;
        }

        if ($("contacto-vacio")) {
            $("contacto-vacio").hidden = activas.length > 0;
        }

        const flotante = $("whatsapp-flotante");

        if (flotante) {

            if (redes.whatsapp) {

                flotante.replaceChildren(
                    crearIcono("whatsapp")
                );

                flotante.href = redes.whatsapp;
                flotante.hidden = false;

            } else {

                flotante.hidden = true;
                flotante.removeAttribute("href");
            }
        }

        const botonContacto = $("hero-contacto");

        if (botonContacto) {

            if (redes.whatsapp) {

                botonContacto.href = redes.whatsapp;
                botonContacto.target = "_blank";
                botonContacto.rel = "noopener noreferrer";
                botonContacto.classList.add("es-whatsapp");

                botonContacto.replaceChildren(
                    crearIcono("whatsapp"),
                    document.createTextNode(" WHATSAPP")
                );

            } else {

                botonContacto.href = "#contacto";
                botonContacto.removeAttribute("target");
                botonContacto.removeAttribute("rel");
                botonContacto.classList.remove("es-whatsapp");
                botonContacto.textContent = "CONTÁCTANOS";
            }
        }
    }

    // ==================================================
    // PORTADA
    // ==================================================

    function actualizarPortada(valor) {

        const imagen = $("hero-imagen");
        const portada = $("inicio");

        if (!imagen || !portada) return;

        const url = urlSegura(valor);

        if (!url) {

            imagen.hidden = true;
            imagen.removeAttribute("src");
            portada.classList.remove("con-imagen");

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

            console.error("No fue posible cargar la portada.");
        };

        imagen.src = url;
    }

    // ==================================================
    // ENTRENADOR
    // ==================================================

    function actualizarEntrenador(data) {

        texto(
            "entrenador-nombre",
            data.nombre_entrenador || "Tu entrenador"
        );

        texto(
            "entrenador-biografia",
            data.biografia || ""
        );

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

    function crearVideo(url) {

        const segura = urlSegura(url);

        if (!segura) return null;

        const original = new URL(segura);
        let embed = null;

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
                "TRAINIGROOS: configuración cargada."
            );

        } catch (error) {

            console.error(
                "Error cargando configuración:",
                error.message
            );
        }
    }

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
        "TRAINIGROOS VERSION 4.1 INICIADO CORRECTAMENTE."
    );

});
