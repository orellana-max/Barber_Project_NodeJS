// Ruta: public/js/app.js

document.addEventListener('DOMContentLoaded', () => {
    cargarServicios();
    cargarBarberos();
    establecerFechaPorDefecto();
    cargarTurnos();

    const formTurno = document.getElementById('form-turno');
    formTurno.addEventListener('submit', agendarTurno);

    const btnRecargar = document.getElementById('btn-recargar-turnos');
    if (btnRecargar) {
        btnRecargar.addEventListener('click', cargarTurnos);
    }
});

// 1. Obtener y renderizar los servicios desde la API
async function cargarServicios() {
    try {
        const res = await fetch('/servicios');
        const servicios = await res.json();

        const listaGrid = document.getElementById('lista-servicios');
        const selectServicio = document.getElementById('servicio');

        listaGrid.innerHTML = '';
        selectServicio.innerHTML = '<option value="">Seleccione un servicio...</option>';

        servicios.forEach(s => {
            // Renderizar tarjeta visual del servicio
            const item = document.createElement('div');
            item.className = 'servicio-card-item';
            item.innerHTML = `
                <span class="servicio-nombre">${s.nombre}</span>
                <span class="servicio-precio">$${s.precio.toLocaleString()}</span>
            `;
            listaGrid.appendChild(item);

            // Renderizar en el select
            const option = document.createElement('option');
            option.value = s.id;
            option.textContent = `${s.nombre} ($${s.precio})`;
            selectServicio.appendChild(option);
        });
    } catch (error) {
        console.error('Error al cargar servicios:', error);
        document.getElementById('lista-servicios').innerHTML = `<p class="loading">Error al cargar servicios</p>`;
    }
}

// 2. Obtener y renderizar los barberos activos
async function cargarBarberos() {
    try {
        const res = await fetch('/staff/barberos');
        const barberos = await res.json();

        const selectBarbero = document.getElementById('barbero');
        selectBarbero.innerHTML = '<option value="">Seleccione un barbero...</option>';

        barberos.forEach(b => {
            const option = document.createElement('option');
            option.value = b.id;
            option.textContent = b.nombre_completo;
            selectBarbero.appendChild(option);
        });
    } catch (error) {
        console.error('Error al cargar barberos:', error);
    }
}

// 3. Establecer fecha por defecto en el input datetime-local
function establecerFechaPorDefecto() {
    const inputFecha = document.getElementById('fecha_hora');

    // Obtener la fecha/hora actual y redondear a la hora siguiente en punto
    const ahora = new Date();
    ahora.setHours(ahora.getHours() + 1, 0, 0, 0); // Ej: Si son 15:20 -> Pone 16:00

    // Formatear a 'YYYY-MM-THH:mm' que exige el input datetime-local
    const year = ahora.getFullYear();
    const month = String(ahora.getMonth() + 1).padStart(2, '0');
    const day = String(ahora.getDate()).padStart(2, '0');
    const hours = String(ahora.getHours()).padStart(2, '0');

    inputFecha.value = `${year}-${month}-${day}T${hours}:00`;
}

// 3.1 Forzar que los minutos del input datetime-local siempre sean :00
const inputFecha = document.getElementById('fecha_hora');

inputFecha.addEventListener('change', (e) => {
    const val = e.target.value; // Ej: "2026-08-16T14:35"
    if (val && val.includes('T')) {
        const [fecha, hora] = val.split('T');
        const horaSolo = hora.split(':')[0];

        // Forzar minutos a :00
        e.target.value = `${fecha}T${horaSolo}:00`;
    }
});

// 4. Enviar datos del formulario con POST a /turnos
async function agendarTurno(e) {
    e.preventDefault();

    const mensaje = document.getElementById('mensaje-respuesta');
    mensaje.className = 'status-message'; // Limpiar clases previas

    const rawFecha = document.getElementById('fecha_hora').value; // Ej: "2026-08-15T16:25"

    if (!rawFecha) { return; }

    // Reemplaza los minutos elegidos por ":00"
    const [fechaParte, horaParte] = rawFecha.split('T');
    const horaSolo = horaParte.split(':')[0]; // Toma solo la hora (Ej: "16")
    const fechaFormatted = `${fechaParte} ${horaSolo}:00`; // Construye "2026-08-15 16:00"

    // Armado del payload JSON
    const datosTurno = {
        cliente: document.getElementById('cliente').value,
        servicio_id: parseInt(document.getElementById('servicio').value),
        barbero_id: parseInt(document.getElementById('barbero').value),
        fecha_hora: fechaFormatted
    };

    try {
        const res = await fetch('/turnos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datosTurno)
        });

        const data = await res.json();

        if (res.ok) {
            mensaje.classList.add('success');
            mensaje.textContent = data.mensaje || `¡Turno agendado con éxito! para ${fechaFormatted}`;
            document.getElementById('form-turno').reset();
            establecerFechaPorDefecto(); // Reestablece la fecha por defecto tras limpiar
            cargarTurnos(); // Recargar la lista de turnos tras agendar uno nuevo
        } else {
            mensaje.classList.add('error');
            mensaje.textContent = data.error || 'Error al agendar el turno.';
        }
    } catch (error) {
        console.error('Error de red:', error);
        mensaje.classList.add('error');
        mensaje.textContent = 'Ocurrió un error al conectar con el servidor.';
    }
}

// 5. Obtener y renderizar la lista de turnos agendados
async function cargarTurnos() {
    const tbody = document.getElementById('tabla-turnos-body');
    if (!tbody) return;

    tbody.innerHTML = `<tr><td colspan="5" class="loading">Cargando turnos agendados...</td></tr>`;

    try {
        const res = await fetch('/turnos');
        const turnos = await res.json();

        if (!res.ok) {
            throw new Error(turnos.error || 'Error al obtener la lista de turnos');
        }

        if (turnos.length === 0) {
            tbody.innerHTML = `<tr><td colspan="5" class="loading">No hay turnos agendados por el momento.</td></tr>`;
            return;
        }

        tbody.innerHTML = ''; // Limpiar loader

        turnos.forEach(t => {
            const tr = document.createElement('tr');

            // Formatear la fecha
            const fechaObj = new Date(t.fecha_hora);
            const fechaFormateada = fechaObj.toLocaleString('es-AR', {
                dateStyle: 'short',
                timeStyle: 'short',
                hour12: false // Desactivar formato de 12 horas
            });

            // Extraer nombres de las asociaciones de Sequelize
            const nombreServicio = t.servicio ? t.servicio.nombre : 'N/A';
            const nombreBarbero = t.barbero ? t.barbero.nombre_completo : 'N/A';

            tr.innerHTML = `
                <td><strong>${t.cliente}</strong></td>
                <td>${nombreServicio}</td>
                <td>${nombreBarbero}</td>
                <td>${fechaFormateada} hs</td>
                <td>
                    <button class="btn-cancelar" onclick="cancelarTurno(${t.id})">Cancelar</button>
                </td>
            `;

            tbody.appendChild(tr);
        });

    } catch (error) {
        console.error('Error al cargar turnos:', error);
        tbody.innerHTML = `<tr><td colspan="5" class="loading" style="color: var(--error-red);">Error al cargar la lista de turnos.</td></tr>`;
    }
}

// 6. Cancelar/Eliminar un turno (DELETE /turnos/:id)
async function cancelarTurno(id) {
    if (!confirm('¿Está seguro de que desea cancelar este turno?')) return;

    try {
        const res = await fetch(`/turnos/${id}`, { method: 'DELETE' });
        const data = await res.json();

        if (res.ok) {
            cargarTurnos(); // Recargar la lista tras eliminar
        } else {
            alert(data.error || 'No se pudo cancelar el turno.');
        }
    } catch (error) {
        console.error('Error al cancelar turno:', error);
        alert('Error de red al intentar cancelar el turno.');
    }
}

