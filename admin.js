
// ========================================
// TRAINIGROOS - PANEL ADMINISTRATIVO
// VERSION 3.2 - TESTIMONIOS CON ANTES Y DESPUES
// ========================================

document.addEventListener('DOMContentLoaded', async () => {

    const $ = id => document.getElementById(id);

    const panel = $('admin-panel');
    const login = $('login-screen');
    const content = $('admin-content');
    const form = $('login-form');
    const btn = $('login-button');

    const dashboard = content.innerHTML;

    let user = null;
    let version = 0;

    const names = {
        dashboard: 'Dashboard',
        inicio: 'Inicio',
        testimonios: 'Testimonios',
        servicios: 'Servicios',
        pagos: 'Pagos',
        multimedia: 'Multimedia',
        apariencia: 'Apariencia',
        contacto: 'Contacto',
        cuenta: 'Mi cuenta'
    };

    // ========================================
    // FUNCIONES GENERALES
    // ========================================

    function el(tag, text, cls) {

        const e = document.createElement(tag);

        if (text !== undefined) e.textContent = text;

        if (cls) e.className = cls;

        return e;
    }

    function message(e, t, bad = false) {

        e.textContent = t;

        e.className = bad
            ? 'message-error'
            : 'message-success';
    }

    function check(r) {

        if (r.error) throw r.error;

        return r.data;
    }

    function button(t, cls = 'btn-primary') {

        const b = el('button', t, cls);

        b.type = 'button';

        return b;
    }

    function card(t) {

        const c = el(
            'section',
            undefined,
            'form-card'
        );

        c.append(el('h2', t));

        return c;
    }

    function safeUrl(v) {

        try {

            const u = new URL(v, location.origin);

            return u.protocol === 'https:' ||
                u.origin === location.origin
                ? u.href
                : null;

        } catch {

            return null;
        }
    }

    // ========================================
    // CONEXION CON SUPABASE
    // ========================================

    if (typeof supabaseClient === 'undefined') {

        message(
            $('login-message'),
            'No se pudo conectar con Supabase.',
            true
        );

        return;
    }

    const db = supabaseClient;

    // ========================================
    // AUTENTICACION
    // ========================================

    async function authorized(u) {

        return !!check(
            await db
                .from('administradores')
                .select('user_id')
                .eq('user_id', u.id)
                .maybeSingle()
        );
    }

    function hide() {

        user = null;

        version++;

        panel.hidden = true;

        login.hidden = false;

        form.reset();

        btn.disabled = false;

        content.innerHTML = dashboard;

        $('admin-email').textContent = '';
    }

    async function enter(u) {

        if (!await authorized(u)) {

            await db.auth.signOut({
                scope: 'local'
            });

            throw Error(
                'Esta cuenta no tiene permisos administrativos.'
            );
        }

        user = u;

        login.hidden = true;

        panel.hidden = false;

        form.reset();

        $('admin-email').textContent =
            u.email || 'Administrador';

        await navigate('dashboard');
    }

    form.addEventListener('submit', async e => {

        e.preventDefault();

        btn.disabled = true;

        message(
            $('login-message'),
            'Verificando...'
        );

        try {

            const d = check(
                await db.auth.signInWithPassword({

                    email: $('email').value.trim(),

                    password: $('password').value

                })
            );

            await enter(d.user);

        } catch (e) {

            message(
                $('login-message'),
                e.message || 'No se pudo iniciar sesión.',
                true
            );

        } finally {

            btn.disabled = false;
        }
    });

    // ========================================
    // CERRAR SESION
    // ========================================

    $('logout-button').onclick = async () => {

        try {

            check(
                await db.auth.signOut({
                    scope: 'local'
                })
            );

            hide();

        } catch (e) {

            alert(e.message);
        }
    };

    db.auth.onAuthStateChange(event => {

        if (event === 'SIGNED_OUT') {

            hide();
        }
    });

    // ========================================
    // SUBIR IMAGENES
    // ========================================

    async function upload(file, folder) {

        const ext = {

            'image/jpeg': 'jpg',

            'image/png': 'png',

            'image/webp': 'webp'

        }[file.type];

        if (!ext || file.size > 10 * 1024 * 1024) {

            throw Error(
                'Usa JPG, PNG o WEBP de máximo 10 MB.'
            );
        }

        const path =
            folder + '/' +
            crypto.randomUUID() + '.' + ext;

        check(
            await db.storage
                .from('multimedia')
                .upload(path, file, {

                    contentType: file.type,

                    upsert: false

                })
        );

        return db.storage
            .from('multimedia')
            .getPublicUrl(path)
            .data.publicUrl;
    }

    // ========================================
    // CONFIGURACION DE CAMPOS
    // ========================================

    const field = (
        key,
        label,
        type = 'text',
        required = false
    ) => ({
        key,
        label,
        type,
        required
    });

    const specs = {

        // INICIO

        inicio: [

            field(
                'nombre_marca',
                'Nombre de la marca',
                'text',
                true
            ),

            field(
                'eslogan',
                'Eslogan principal',
                'text',
                true
            ),

            field(
                'descripcion',
                'Descripción',
                'textarea',
                true
            ),

            field(
                'texto_boton',
                'Texto del botón principal',
                'text',
                true
            ),

            field(
                'portada_url',
                'Imagen de portada',
                'image'
            )

        ],

        // APARIENCIA

        apariencia: [

            field(
                'logo_url',
                'Logotipo',
                'image'
            ),

            field(
                'color_primario',
                'Color principal',
                'color'
            ),

            field(
                'color_fondo',
                'Color de fondo',
                'color'
            ),

            field(
                'color_texto',
                'Color del texto',
                'color'
            )

        ],

        // CONTACTO Y REDES SOCIALES

        contacto: [

            field(
                'nombre_entrenador',
                'Nombre del entrenador'
            ),

            field(
                'biografia',
                'Biografía',
                'textarea'
            ),

            field(
                'whatsapp',
                'WhatsApp (número internacional)'
            ),

            field(
                'instagram',
                'Instagram (URL)',
                'url'
            ),

            field(
                'facebook',
                'Facebook (URL)',
                'url'
            ),

            field(
                'tiktok',
                'TikTok (URL)',
                'url'
            ),

            field(
                'youtube',
                'YouTube (URL)',
                'url'
            ),

            field(
                'correo',
                'Correo comercial público',
                'email'
            )

        ],

        // TESTIMONIOS: FOTOGRAFIAS ANTES Y DESPUES

        testimonios: [

            field(
                'nombre',
                'Nombre autorizado del cliente',
                'text',
                true
            ),

            field(
                'comentario',
                'Testimonio',
                'textarea',
                true
            ),

            field(
                'calificacion',
                'Calificación (1-5)',
                'number'
            ),

            field(
                'imagen_antes_url',
                'Fotografía ANTES',
                'image'
            ),

            field(
                'imagen_despues_url',
                'Fotografía DESPUÉS',
                'image'
            ),

            field(
                'video_url',
                'Enlace de video autorizado',
                'url'
            )

        ],

        // SERVICIOS

        servicios: [

            field(
                'nombre',
                'Nombre del servicio',
                'text',
                true
            ),

            field(
                'descripcion',
                'Descripción',
                'textarea'
            ),

            field(
                'precio',
                'Precio',
                'number'
            ),

            field(
                'moneda',
                'Moneda'
            ),

            field(
                'modalidad',
                'Modalidad'
            ),

            field(
                'duracion',
                'Duración'
            ),

            field(
                'imagen_url',
                'Imagen',
                'image'
            ),

            field(
                'enlace_pago',
                'Enlace de pago',
                'url'
            )

        ],

        // PAGOS

        pagos: [

            field(
                'nombre',
                'Nombre del método',
                'text',
                true
            ),

            field(
                'descripcion',
                'Descripción pública',
                'textarea'
            ),

            field(
                'enlace',
                'Enlace de pago',
                'url'
            ),

            field(
                'imagen_url',
                'Imagen o QR público',
                'image'
            )

        ]

    };

    // ========================================
    // GENERADOR DE FORMULARIOS
    // ========================================

    function editor(title, fields, row, save, folder) {

        const c = card(title);

        const f = el('form');

        const status = el('p');

        status.setAttribute('role', 'status');

        const inputs = [];

        for (const s of fields) {

            const wrap = el(
                'div',
                undefined,
                'form-group'
            );

            const label = el(
                'label',
                s.label
            );

            const input = el(
                s.type === 'textarea'
                    ? 'textarea'
                    : 'input'
            );

            input.id = 'edit-' + s.key;

            label.htmlFor = input.id;

            wrap.append(label);

            if (s.type === 'image') {

                input.type = 'file';

                input.accept =
                    'image/jpeg,image/png,image/webp';

                const old = safeUrl(
                    row[s.key] || ''
                );

                if (row[s.key] && old) {

                    const img = el('img');

                    img.src = old;

                    img.alt = s.label;

                    img.className = 'image-preview';

                    wrap.append(img);
                }

                wrap.append(input);

                const remove = el('input');

                remove.type = 'checkbox';

                remove.style.width = 'auto';

                const l = el(
                    'label',
                    ' Quitar imagen actual'
                );

                l.prepend(remove);

                wrap.append(l);

                inputs.push({
                    s,
                    input,
                    remove
                });

            } else {

                if (s.type !== 'textarea') {

                    input.type = s.type;
                }

                input.required = s.required;

                if (s.type === 'checkbox') {

                    input.checked = !!row[s.key];

                } else {

                    input.value =
                        row[s.key] ??
                        (
                            s.type === 'color'
                                ? '#080808'
                                : ''
                        );
                }

                if (s.type === 'number') {

                    input.step =
                        s.key === 'precio'
                            ? '0.01'
                            : '1';

                    if (s.key === 'precio') {

                        input.min = '0';
                    }

                    if (s.key === 'calificacion') {

                        input.min = '1';

                        input.max = '5';
                    }
                }

                wrap.append(input);

                inputs.push({
                    s,
                    input
                });
            }

            f.append(wrap);
        }

        const b = button('Guardar cambios');

        b.type = 'submit';

        f.append(b, status);

        c.append(f);

        // GUARDAR INFORMACION

        f.onsubmit = async e => {

            e.preventDefault();

            b.disabled = true;

            message(status, 'Guardando...');

            try {

                if (!user) {

                    throw Error(
                        'Inicia sesión nuevamente.'
                    );
                }

                const values = {};

                for (const { s, input, remove } of inputs) {

                    if (s.type === 'image') {

                        if (input.files[0]) {

                            values[s.key] = await upload(
                                input.files[0],
                                folder
                            );

                        } else if (remove.checked) {

                            values[s.key] = null;
                        }

                    } else if (s.type === 'checkbox') {

                        values[s.key] = input.checked;

                    } else if (s.type === 'number') {

                        values[s.key] =
                            input.value === ''
                                ? null
                                : Number(input.value);

                    } else {

                        const v = input.value.trim();

                        if (s.required && !v) {

                            throw Error(
                                'Completa ' + s.label
                            );
                        }

                        if (
                            s.type === 'url' &&
                            v &&
                            !v.startsWith('https://')
                        ) {

                            throw Error(
                                'Utiliza una URL https://'
                            );
                        }

                        if (s.key === 'whatsapp' && v) {

                            const numero =
                                v.replace(/[\s()+-]/g, '');

                            if (
                                !/^[1-9][0-9]{7,14}$/.test(numero)
                            ) {

                                throw Error(
                                    'WhatsApp: escribe el número con indicativo internacional, sin enlace.'
                                );
                            }

                            values[s.key] = numero;

                        } else {

                            values[s.key] = v || null;
                        }
                    }
                }

                await save(values);

                message(
                    status,
                    'Cambios guardados correctamente.'
                );

            } catch (e) {

                message(
                    status,
                    e.message,
                    true
                );

            } finally {

                b.disabled = false;
            }
        };

        return c;
    }

    // ========================================
    // INICIO, APARIENCIA Y CONTACTO
    // ========================================

    async function config(section, v) {

        const row = check(

            await db
                .from('configuracion')
                .select('*')
                .eq('id', 1)
                .single()

        );

        if (v !== version) return;

        content.replaceChildren(

            editor(

                names[section],

                specs[section],

                row,

                async values => {

                    check(

                        await db
                            .from('configuracion')
                            .update(values)
                            .eq('id', 1)
                            .select('id')
                            .single()

                    );
                },

                section === 'inicio'
                    ? 'portadas'
                    : section === 'apariencia'
                        ? 'logos'
                        : 'contacto'

            )
        );
    }

    // ========================================
    // TESTIMONIOS, SERVICIOS Y PAGOS
    // ========================================

    async function records(section, v) {

        const rows = check(

            await db
                .from(section)
                .select('*')
                .order('orden')
                .order('creado_en')

        );

        if (v !== version) return;

        const c = card(names[section]);

        const add = button('Agregar nuevo');

        const list = el('div');

        c.append(add, list);

        content.replaceChildren(c);

        const fields = [

            ...specs[section],

            field(
                'orden',
                'Orden de aparición',
                'number'
            ),

            field(
                'activo',
                'Publicado',
                'checkbox'
            )

        ];

        function open(row) {

            const ed = editor(

                row.id
                    ? 'Editar registro'
                    : 'Nuevo registro',

                fields,

                row,

                async values => {

                    values.orden =
                        values.orden ?? 0;

                    if (section === 'testimonios') {

                        values.calificacion =
                            values.calificacion ?? 5;
                    }

                    if (section === 'servicios') {

                        values.moneda =
                            values.moneda || 'COP';
                    }

                    if (row.id) {

                        check(

                            await db
                                .from(section)
                                .update(values)
                                .eq('id', row.id)
                                .select('id')
                                .single()

                        );

                    } else {

                        check(

                            await db
                                .from(section)
                                .insert(values)
                                .select('id')
                                .single()

                        );
                    }

                    if (v === version) {

                        await navigate(section);
                    }
                },

                section
            );

            const cancel = button(
                'Volver',
                'btn-secondary'
            );

            cancel.onclick = () => navigate(section);

            ed.append(cancel);

            content.replaceChildren(ed);
        }

        add.onclick = () => open({

            orden: 0,

            activo: false,

            moneda: 'COP',

            calificacion: 5

        });

        if (!rows.length) {

            list.append(

                el(
                    'p',
                    'Todavía no hay registros.'
                )

            );
        }

        for (const row of rows) {

            const item = card(row.nombre);

            item.append(

                el(
                    'p',
                    row.activo
                        ? 'Publicado'
                        : 'Oculto'
                )

            );

            const edit = button('Editar');

            const del = button(
                'Eliminar',
                'btn-danger'
            );

            edit.onclick = () => open(row);

            del.onclick = async () => {

                if (!confirm('¿Eliminar este registro?')) {

                    return;
                }

                try {

                    check(

                        await db
                            .from(section)
                            .delete()
                            .eq('id', row.id)
                            .select('id')
                            .single()

                    );

                    await navigate(section);

                } catch (e) {

                    alert(e.message);
                }
            };

            item.append(edit, del);

            list.append(item);
        }
    }

    // ========================================
    // MULTIMEDIA
    // ========================================

    async function media(v) {

        const bucket = db.storage
            .from('multimedia');

        const c = card('Archivos públicos');

        const status = el('p');

        const input = el('input');

        const b = button('Subir imagen');

        input.type = 'file';

        input.accept =
            'image/jpeg,image/png,image/webp';

        c.append(

            el(
                'p',
                'Sube solo imágenes autorizadas para publicación. Los enlaces públicos son accesibles a cualquier persona.'
            ),

            input,

            b,

            status

        );

        if (v !== version) return;

        content.replaceChildren(c);

        b.onclick = async () => {

            if (!input.files[0]) return;

            b.disabled = true;

            try {

                await upload(
                    input.files[0],
                    'imagenes'
                );

                if (v === version) {

                    await navigate('multimedia');
                }

            } catch (e) {

                message(
                    status,
                    e.message,
                    true
                );

            } finally {

                b.disabled = false;
            }
        };

        const folders = [

            'portadas',

            'logos',

            'testimonios',

            'servicios',

            'pagos',

            'imagenes',

            'videos'

        ];

        for (const folder of folders) {

            const files = check(

                await bucket.list(folder, {
                    limit: 100
                })

            );

            if (v !== version) return;

            for (const file of files) {

                if (!file.id) continue;

                const path =
                    folder + '/' + file.name;

                const url =
                    bucket.getPublicUrl(path)
                        .data.publicUrl;

                const row = el(
                    'div',
                    undefined,
                    'form-card'
                );

                const a = el('a', path);

                a.href = url;

                a.target = '_blank';

                a.rel = 'noopener noreferrer';

                const copy = button(
                    'Copiar enlace',
                    'btn-secondary'
                );

                const del = button(
                    'Eliminar',
                    'btn-danger'
                );

                copy.onclick = async () => {

                    try {

                        await navigator.clipboard
                            .writeText(url);

                        message(
                            status,
                            'Enlace copiado.'
                        );

                    } catch (e) {

                        message(
                            status,
                            e.message,
                            true
                        );
                    }
                };

                del.onclick = async () => {

                    if (!confirm(
                        'Eliminar puede romper imágenes ya publicadas. ¿Continuar?'
                    )) return;

                    try {

                        check(
                            await bucket.remove([path])
                        );

                        await navigate('multimedia');

                    } catch (e) {

                        message(
                            status,
                            e.message,
                            true
                        );
                    }
                };

                row.append(

                    a,

                    el('p', ''),

                    copy,

                    del

                );

                c.append(row);
            }
        }
    }

    // ========================================
    // MI CUENTA
    // ========================================

    function account() {

        const c = card(
            'Cambiar mi contraseña'
        );

        const f = el('form');

        const a = el('input');

        const b = el('input');

        const submit = button(
            'Actualizar contraseña'
        );

        const status = el('p');

        for (const [i, t] of [

            [a, 'Nueva contraseña'],

            [b, 'Confirmar contraseña']

        ]) {

            i.type = 'password';

            i.autocomplete = 'new-password';

            i.minLength = 12;

            i.required = true;

            i.placeholder = t;

            const l = el('label', t);

            l.append(i);

            f.append(l);
        }

        submit.type = 'submit';

        f.append(submit, status);

        c.append(f);

        content.replaceChildren(c);

        f.onsubmit = async e => {

            e.preventDefault();

            if (a.value !== b.value) {

                message(

                    status,

                    'Las contraseñas no coinciden.',

                    true

                );

                return;
            }

            submit.disabled = true;

            try {

                check(

                    await db.auth.updateUser({

                        password: a.value

                    })

                );

                f.reset();

                message(
                    status,
                    'Contraseña actualizada.'
                );

            } catch (e) {

                message(
                    status,
                    e.message,
                    true
                );

            } finally {

                submit.disabled = false;
            }
        };
    }

    // ========================================
    // NAVEGACION ADMINISTRATIVA
    // ========================================

    async function navigate(section) {

        if (!user) return;

        const v = ++version;

        $('section-title').textContent =
            names[section];

        document
            .querySelectorAll('.admin-nav button')
            .forEach(b => {

                b.classList.toggle(

                    'active',

                    b.dataset.section === section

                );
            });

        content.textContent = 'Cargando...';

        try {

            // DASHBOARD

            if (section === 'dashboard') {

                content.innerHTML = dashboard;

                const results = await Promise.all(

                    [
                        'servicios',

                        'testimonios',

                        'pagos'

                    ].map(t =>

                        db.from(t).select('*', {

                            count: 'exact',

                            head: true

                        })
                    )
                );

                if (v !== version) return;

                [

                    'servicios',

                    'testimonios',

                    'pagos'

                ].forEach((t, i) => {

                    $('total-' + t).textContent =
                        results[i].error
                            ? 'Error'
                            : results[i].count ?? 0;

                });

                $('estado-sitio').textContent =
                    results.some(r => r.error)
                        ? 'Revisar conexión'
                        : 'Base de datos conectada';

            } else if (

                [
                    'inicio',
                    'apariencia',
                    'contacto'
                ].includes(section)

            ) {

                await config(section, v);

            } else if (

                [
                    'testimonios',
                    'servicios',
                    'pagos'
                ].includes(section)

            ) {

                await records(section, v);

            } else if (section === 'multimedia') {

                await media(v);

            } else if (section === 'cuenta') {

                account();
            }

        } catch (e) {

            if (v === version) {

                content.textContent =
                    'Error: ' + e.message;
            }
        }
    }

    document
        .querySelectorAll('.admin-nav button')
        .forEach(b => {

            b.onclick = () =>
                navigate(b.dataset.section);

        });

    // ========================================
    // RECUPERAR SESION
    // ========================================

    try {

        const r = await db.auth.getUser();

        if (r.data?.user) {

            await enter(r.data.user);

        } else {

            hide();
        }

    } catch (e) {

        hide();

        message(
            $('login-message'),
            e.message,
            true
        );
    }

});
