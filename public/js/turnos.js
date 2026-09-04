let turnosCache = [];

document.addEventListener('DOMContentLoaded', () => {
    cargarSelectores();
    establecerFechaPorDefecto();
    inicializarFormularioCliente();
    cargarTurnosDashboard();

    const formTurno = document.getElementById('form-turno');
    const btnRefresh = document.getElementById('btn-refresh-turnos');
    const btnCancelEdit = document.getElementById('btn-cancel-edit');
    const inputFecha = document.getElementById('fecha_hora');

    if (formTurno) formTurno.addEventListener('submit', guardarTurno);
    if (btnRefresh) btnRefresh.addEventListener('click', cargarTurnosDashboard);
    if (btnCancelEdit) btnCancelEdit.addEventListener('click', resetearFormularioTurno);

    // Forzar minutos a :00 si el usuario intenta cambiarlos manualmente
    if (inputFecha) {
        inputFecha.addEventListener('change', (e) => {
            const val = e.target.value;
            if (val && val.includes('T')) {
                const [fecha, hora] = val.split('T');
                const horaSolo = hora.split(':')[0];
                e.target.value = `${fecha}T${horaSolo}:00`;
            }
        });
    }
});

// Inicializar campos del cliente según su sesión
function inicializarFormularioCliente() {
    if (typeof usuarioActual === 'undefined') return;

    const inputClienteId = document.getElementById('cliente_id');
    const inputNombre = document.getElementById('cliente_nombre');
    const inputApellido = document.getElementById('cliente_apellido');
    const inputEmail = document.getElementById('cliente_email');
    const inputTelefono = document.getElementById('cliente_telefono');

    if (usuarioActual.rol === 'cliente') {
        if (inputClienteId) inputClienteId.value = usuarioActual.cliente_id || '';
        if (inputNombre) {
            inputNombre.value = usuarioActual.nombre || '';
            inputNombre.readOnly = true;
        }
        if (inputApellido) {
            inputApellido.value = usuarioActual.apellido || '';
            inputApellido.readOnly = true;
        }
        if (inputEmail) {
            inputEmail.value = usuarioActual.email || '';
            inputEmail.readOnly = true;
        }
        if (inputTelefono) {
            inputTelefono.value = usuarioActual.telefono || '';
            inputTelefono.readOnly = true;
        }
    }
}

// Helper para identificar si el usuario logueado es barbero exclusivo (no admin ni cajero)
function esBarberoPuro() {
    if (typeof usuarioActual === 'undefined') return false;
    return (usuarioActual.rol === 'barbero' || usuarioActual.es_barbero) &&
           !usuarioActual.es_admin &&
           !usuarioActual.es_cajero &&
           usuarioActual.rol !== 'admin' &&
           usuarioActual.rol !== 'cajero';
}

// Carga de Selectores (Barberos y Servicios)
async function cargarSelectores() {
    const selectBarbero = document.getElementById('barbero_id');
    const selectServicio = document.getElementById('servicio_id');

    try {
        const [resBarberos, resServicios] = await Promise.all([
            fetch('/staff/barberos'),
            fetch('/servicios')
        ]);

        const barberos = await resBarberos.json();
        const servicios = await resServicios.json();

        selectBarbero.innerHTML = '<option value="">Seleccione un Barbero...</option>';
        barberos.forEach(b => {
            selectBarbero.innerHTML += `<option value="${b.id}">${b.nombre_completo}</option>`;
        });

        // 🔒 Privacidad Barbero: Si es barbero exclusivo, preseleccionar y fijar su propio barbero_id
        if (esBarberoPuro() && usuarioActual.staff_id) {
            selectBarbero.value = usuarioActual.staff_id;
            selectBarbero.disabled = true;
        }

        selectServicio.innerHTML = '<option value="">Seleccione un Servicio...</option>';
        servicios.forEach(s => {
            selectServicio.innerHTML += `<option value="${s.id}">${s.nombre} ($${s.precio})</option>`;
        });

    } catch (error) {
        console.error('Error al cargar selectores:', error);
    }
}

// Calcular y asignar la fecha/hora por defecto y el atributo "min"
function establecerFechaPorDefecto() {
    const inputFecha = document.getElementById('fecha_hora');
    if (!inputFecha) return;

    // Próxima hora en punto
    const ahora = new Date();
    ahora.setHours(ahora.getHours() + 1, 0, 0, 0);
    const year = ahora.getFullYear();
    const month = String(ahora.getMonth() + 1).padStart(2, '0');
    const day = String(ahora.getDate()).padStart(2, '0');
    const hours = String(ahora.getHours()).padStart(2, '0');
    const valorPorDefecto = `${year}-${month}-${day}T${hours}:00`;
    inputFecha.value = valorPorDefecto;
    inputFecha.min = valorPorDefecto; // 🔒 Evita seleccionar horas o fechas pasadas
}

// Cargar y Listar Turnos según Permisos de Rol
async function cargarTurnosDashboard() {
    const tbody = document.getElementById('tabla-turnos-body');
    if (!tbody) return;

    tbody.innerHTML = '<tr><td colspan="7" class="loading">Cargando turnos agendados...</td></tr>';

    try {
        // Si es barbero puro, solicitar al backend directamente sus turnos asignados
        let url = '/turnos';
        if (esBarberoPuro() && usuarioActual.staff_id) {
            url = `/turnos?barbero_id=${usuarioActual.staff_id}`;
        }

        const res = await fetch(url);
        let turnos = await res.json();

        // 🔒 Filtros de Privacidad en Frontend (Doble capa de seguridad):
        if (usuarioActual.rol === 'cliente') {
            turnos = turnos.filter(t => 
                (usuarioActual.cliente_id && t.cliente_id === usuarioActual.cliente_id) ||
                (t.cliente && t.cliente.usuario_id === usuarioActual.id)
            );
        } else if (esBarberoPuro() && usuarioActual.staff_id) {
            // Privacidad Barbero: solo puede ver sus turnos asignados
            turnos = turnos.filter(t => t.barbero_id === usuarioActual.staff_id);
        }

        turnosCache = turnos;

        // Personalizar título de la Agenda según el perfil
        const tituloAgenda = document.getElementById('titulo-agenda');
        if (tituloAgenda) {
            if (esBarberoPuro()) {
                tituloAgenda.textContent = `📋 Mi Agenda de Turnos (${usuarioActual.nombre_completo || 'Barbero'})`;
            } else if (usuarioActual.rol === 'cliente') {
                tituloAgenda.textContent = '📋 Mis Turnos Agendados';
            } else {
                tituloAgenda.textContent = '📋 Agenda General de Turnos';
            }
        }

        if (turnosCache.length === 0) {
            let mensajeVacio = 'No hay turnos agendados por el momento.';
            if (usuarioActual.rol === 'cliente') {
                mensajeVacio = 'No tienes turnos agendados por el momento.';
            } else if (esBarberoPuro()) {
                mensajeVacio = 'No tienes turnos asignados en tu agenda por el momento.';
            }
            tbody.innerHTML = `<tr><td colspan="7" class="loading">${mensajeVacio}</td></tr>`;
            return;
        }

        tbody.innerHTML = '';

        turnosCache.forEach(t => {
            const tr = document.createElement('tr');

            const clienteNombre = t.cliente 
                ? `${t.cliente.nombre} ${t.cliente.apellido}`.trim() 
                : 'N/A';
            const barberoNombre = t.barbero ? t.barbero.nombre_completo : 'N/A';
            const servicioNombre = t.servicio ? t.servicio.nombre : 'N/A';
            const servicioPrecio = t.servicio ? `$${t.servicio.precio}` : 'N/A';

            // Formatear Fecha
            const fechaObj = new Date(t.fecha_hora);
            const fechaFormateada = fechaObj.toLocaleString('es-AR', {
                dateStyle: 'short',
                timeStyle: 'short',
                hour12: false
            });

            // Regla de Permisos para Botones de Acción
            const esAdminOCajero = usuarioActual.rol === 'admin' || usuarioActual.rol === 'cajero' || usuarioActual.es_admin || usuarioActual.es_cajero;
            const esSuTurnoCliente = (usuarioActual.cliente_id && t.cliente_id === usuarioActual.cliente_id) ||
                              (t.cliente && t.cliente.usuario_id === usuarioActual.id);
            const esSuTurnoBarbero = esBarberoPuro() && usuarioActual.staff_id && (t.barbero_id === usuarioActual.staff_id);

            const puedeGestionar = esAdminOCajero || esSuTurnoCliente || esSuTurnoBarbero;

            let botonesAccion = '';
            if (puedeGestionar) {
                botonesAccion = `
                    <button class="btn-secondary" style="padding: 4px 8px; font-size: 0.75rem;" onclick="prepararEdicionTurno(${t.id})">Editar</button>
                    <button class="btn-cancelar" onclick="eliminarTurno(${t.id})">Cancelar</button>
                `;
            } else {
                botonesAccion = `<span class="loading" style="font-size: 0.8rem;">Sin permisos</span>`;
            }

            tr.innerHTML = `
                <td><b>#${t.id}</b></td>
                <td>${clienteNombre}</td>
                <td>${barberoNombre}</td>
                <td>${servicioNombre}</td>
                <td>${fechaFormateada} hs</td>
                <td style="color: var(--accent-gold); font-weight: 600;">${servicioPrecio}</td>
                <td style="display: flex; gap: 6px;">${botonesAccion}</td>
            `;

            tbody.appendChild(tr);
        });

    } catch (error) {
        console.error('Error al cargar turnos:', error);
        tbody.innerHTML = '<tr><td colspan="7" class="loading" style="color: var(--error-red);">Error al obtener turnos.</td></tr>';
    }
}

// Guardar o Actualizar Turno (POST / PUT)
async function guardarTurno(e) {
    e.preventDefault();

    const msg = document.getElementById('turno-message');
    msg.textContent = '';
    msg.className = 'auth-message';

    const id = document.getElementById('turno-id').value;
    let cliente_id = parseInt(document.getElementById('cliente_id').value);
    let barbero_id = parseInt(document.getElementById('barbero_id').value);
    const servicio_id = parseInt(document.getElementById('servicio_id').value);
    const rawFecha = document.getElementById('fecha_hora').value;

    // Si es barbero puro, forzar que el barbero_id sea su propio staff_id
    if (esBarberoPuro() && usuarioActual.staff_id) {
        barbero_id = usuarioActual.staff_id;
    }

    // Si es cliente y no tiene cliente_id cargado en el input, usar el de la sesión
    if (!cliente_id && usuarioActual.cliente_id) {
        cliente_id = usuarioActual.cliente_id;
    }

    // Si es un miembro del Staff registrando un cliente manual (no logueado)
    if (!cliente_id) {
        const nombre = document.getElementById('cliente_nombre').value.trim();
        const apellido = document.getElementById('cliente_apellido').value.trim();
        const telefono = document.getElementById('cliente_telefono').value.trim();

        if (!nombre || !apellido) {
            msg.className = 'auth-message error';
            msg.textContent = 'El nombre y apellido del cliente son obligatorios.';
            return;
        }

        try {
            // Crear o registrar cliente en base de datos
            const resCliente = await fetch('/clientes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nombre, apellido, telefono })
            });
            const dataCliente = await resCliente.json();
            if (!resCliente.ok) {
                msg.className = 'auth-message error';
                msg.textContent = dataCliente.error || 'No se pudo registrar al cliente.';
                return;
            }
            cliente_id = dataCliente.cliente.id;
        } catch (err) {
            msg.className = 'auth-message error';
            msg.textContent = 'Error al crear el perfil del cliente.';
            return;
        }
    }

    const fecha_hora = rawFecha.replace('T', ' '); // Formato API: YYYY-MM-DD HH:MM
    const payload = { cliente_id, barbero_id, servicio_id, fecha_hora };
    const url = id ? `/turnos/${id}` : '/turnos';
    const method = id ? 'PUT' : 'POST';

    try {
        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await res.json();

        if (!res.ok) {
            msg.className = 'auth-message error';
            msg.textContent = data.error || 'Error al procesar la reserva.';
            return;
        }

        msg.className = 'auth-message success';
        msg.textContent = data.mensaje || 'Reserva guardada con éxito.';

        resetearFormularioTurno();
        cargarTurnosDashboard();

    } catch (error) {
        console.error('Error al guardar turno:', error);
        msg.className = 'auth-message error';
        msg.textContent = 'Error de conexión con el servidor.';
    }
}

// Cargar datos en el formulario para editar
window.prepararEdicionTurno = (id) => {
    const turno = turnosCache.find(t => t.id === id);
    if (!turno) return;

    document.getElementById('turno-id').value = turno.id;
    document.getElementById('cliente_id').value = turno.cliente_id;

    if (turno.cliente) {
        document.getElementById('cliente_nombre').value = turno.cliente.nombre || '';
        document.getElementById('cliente_apellido').value = turno.cliente.apellido || '';
        document.getElementById('cliente_telefono').value = turno.cliente.telefono || '';
        if (turno.cliente.usuario) {
            document.getElementById('cliente_email').value = turno.cliente.usuario.email || '';
        }
    }

    document.getElementById('barbero_id').value = turno.barbero_id;
    if (esBarberoPuro() && usuarioActual.staff_id) {
        document.getElementById('barbero_id').disabled = true;
    }
    document.getElementById('servicio_id').value = turno.servicio_id;
    document.getElementById('fecha_hora').value = turno.fecha_hora.replace(' ', 'T');

    document.getElementById('form-title').textContent = `✏️ Modificar Turno #${turno.id}`;
    document.getElementById('btn-submit-turno').textContent = 'Actualizar Reserva';
    document.getElementById('btn-cancel-edit').style.display = 'inline-block';
};

function resetearFormularioTurno() {
    document.getElementById('turno-id').value = '';
    document.getElementById('form-turno').reset();

    inicializarFormularioCliente();
    establecerFechaPorDefecto();

    // Si es barbero puro, restaurar su selección fija
    if (esBarberoPuro() && usuarioActual.staff_id) {
        const selectBarbero = document.getElementById('barbero_id');
        if (selectBarbero) {
            selectBarbero.value = usuarioActual.staff_id;
            selectBarbero.disabled = true;
        }
    }

    document.getElementById('form-title').textContent = '📅 Agendar Nuevo Turno';
    document.getElementById('btn-submit-turno').textContent = 'Confirmar Reserva';
    document.getElementById('btn-cancel-edit').style.display = 'none';
}

// Cancelar / Eliminar Turno
window.eliminarTurno = async (id) => {
    if (!confirm(`¿Estás seguro de que deseas cancelar el turno #${id}?`)) return;

    try {
        const res = await fetch(`/turnos/${id}`, { method: 'DELETE' });
        const data = await res.json();

        if (res.ok) {
            cargarTurnosDashboard();
        } else {
            alert(data.error || 'No se pudo cancelar el turno.');
        }
    } catch (error) {
        console.error('Error al eliminar turno:', error);
        alert('Error de conexión al intentar cancelar.');
    }
};