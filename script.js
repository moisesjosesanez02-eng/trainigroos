
// ========================================
// TRAINIGROOS - JAVASCRIPT PRINCIPAL
// ========================================

document.addEventListener("DOMContentLoaded", function () {

    console.log("TRAINIGROOS - Sitio web iniciado correctamente");

    // ========================================
    // ELEMENTOS DE NAVEGACIÓN
    // ========================================

    const navLinks = document.querySelectorAll(".nav-links a");
    const sections = document.querySelectorAll("main section");

    // ========================================
    // IDENTIFICAR LA SECCIÓN ACTIVA
    // ========================================

    function actualizarNavegacion() {

        let seccionActual = "inicio";

        const header = document.querySelector("header");
        const offset = header ? header.offsetHeight + 40 : 120;

        sections.forEach(function (section) {

            const sectionTop = section.offsetTop;

            if (window.scrollY >= sectionTop - offset) {
                seccionActual = section.getAttribute("id");
            }

        });

        // Detectar cuando llegamos al final de la página

        if (
            window.scrollY + window.innerHeight >=
            document.documentElement.scrollHeight - 5
        ) {
            seccionActual = sections[sections.length - 1].id;
        }

        navLinks.forEach(function (link) {

            const activo =
                link.getAttribute("href") === "#" + seccionActual;

            link.classList.toggle("active", activo);

            link.style.color = activo ? "#00B5DC" : "";

            if (activo) {
                link.setAttribute("aria-current", "location");
            } else {
                link.removeAttribute("aria-current");
            }

        });

    }

    window.addEventListener("scroll", actualizarNavegacion, {
        passive: true
    });

    actualizarNavegacion();

    // ========================================
    // ACTUALIZACIÓN AUTOMÁTICA DEL AÑO
    // ========================================

    const footer = document.querySelector("footer");

    if (footer) {

        const copyright = Array.from(
            footer.querySelectorAll("p")
        ).find(function (elemento) {
            return elemento.textContent.includes("©");
        });

        if (copyright) {

            const year = new Date().getFullYear();

            copyright.textContent =
                "© " + year +
                " TRAINIGROOS. Todos los derechos reservados.";

        }

    }

});
