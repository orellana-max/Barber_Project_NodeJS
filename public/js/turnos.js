let turnosCache = [];

document.addEventListener('DOMContentLoaded', () => {
    cargarSelectores();
    cargarTurnosDashboard();

    const formTurno = document.getElementById('form-turno');
    const btnRefresh = document.getElementById('btn-refresh-turnos');
    const btnCancelEdit = document.getElementById('btn-cancel-edit');

    if (formTurno) formTurno.addEventListener('submit', guardarTurno);
    if (btnRefresh) btnRefresh.addEventListener('click', cargarTurnosDashboard);
    if (btnCancelEdit) btnCancelEdit.addEventListener('click', resetearFormularioTurno);
});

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

        selectServicio.innerHTML = '<option value="">Seleccione un Servicio...</option>';
        servicios.forEach(s => {
            selectServicio.innerHTML += `<option value="${s.id}">${s.nombre} ($${s.precio})</option>`;
        });

    } catch (error) {
        console.error('Error al cargar selectores:', error);
    }
}

// Cargar y Listar Turnos según Permisos de Rol
async function cargarTurnosDashboard() {
    const tbody = document.getElementById('tabla-turnos-body');
    if (!tbody) return;

    tbody.innerHTML = '<tr><td colspan="7" class="loading">Cargando turnos agendados...</td></tr>';

    try {
        const res = await fetch('/turnos');
        turnosCache = await res.json();

        if (turnosCache.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="loading">No hay turnos agendados por el momento.</td></tr>';
            return;
        }

        tbody.innerHTML = '';

        turnosCache.forEach(t => {
            const tr = document.createElement('tr');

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
            const esStaff = usuarioActual.rol !== 'cliente';
            const esSuTurno = t.cliente.toLowerCase() === usuarioActual.email.toLowerCase();

            let botonesAccion = '';
            if (esStaff || esSuTurno) {
                botonesAccion = `
                    <button class="btn-secondary" style="padding: 4px 8px; font-size: 0.75rem;" onclick="prepararEdicionTurno(${t.id})">Editar</button>
                    <button class="btn-cancelar" onclick="eliminarTurno(${t.id})">Cancelar</button>
                `;
            } else {
                botonesAccion = `<span class="loading" style="font-size: 0.8rem;">Sin permisos</span>`;
            }

            tr.innerHTML = `
                <td><b>#${t.id}</b></td>
                <td>${t.cliente}</td>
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
    const cliente = document.getElementById('cliente').value.trim();
    const barbero_id = parseInt(document.getElementById('barbero_id').value);
    const servicio_id = parseInt(document.getElementById('servicio_id').value);
    const rawFecha = document.getElementById('fecha_hora').value;

    const fecha_hora = rawFecha.replace('T', ' '); // Formato API: YYYY-MM-DD HH:MM

    const payload = { cliente, barbero_id, servicio_id, fecha_hora };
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
    document.getElementById('cliente').value = turno.cliente;
    document.getElementById('barbero_id').value = turno.barbero_id;
    document.getElementById('servicio_id').value = turno.servicio_id;
    document.getElementById('fecha_hora').value = turno.fecha_hora.replace(' ', 'T');

    document.getElementById('form-title').textContent = `✏️ Modificar Turno #${turno.id}`;
    document.getElementById('btn-submit-turno').textContent = 'Actualizar Reserva';
    document.getElementById('btn-cancel-edit').style.display = 'inline-block';
};

function resetearFormularioTurno() {
    document.getElementById('turno-id').value = '';
    document.getElementById('form-turno').reset();

    if (usuarioActual.rol === 'cliente') {
        document.getElementById('cliente').value = usuarioActual.email;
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