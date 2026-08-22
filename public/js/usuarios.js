document.addEventListener('DOMContentLoaded', () => {
    // Validar si el usuario actual es Admin
    if (typeof usuarioActual !== 'undefined' && usuarioActual.rol === 'admin') {
        const secUsuarios = document.getElementById('sec-gestion-usuarios');
        if (secUsuarios) secUsuarios.style.display = 'block';

        cargarUsuarios();

        const btnRefresh = document.getElementById('btn-refresh-usuarios');
        const formUsuario = document.getElementById('form-usuario');

        if (btnRefresh) btnRefresh.addEventListener('click', cargarUsuarios);
        if (formUsuario) formUsuario.addEventListener('submit', guardarUsuarioAdmin);
    }
});

let usuariosCache = [];

// 1. Obtener y listar usuarios desde el Backend
async function cargarUsuarios() {
    const tbody = document.getElementById('tabla-usuarios-body');
    if (!tbody) return;

    tbody.innerHTML = '<tr><td colspan="4" class="loading">Cargando usuarios...</td></tr>';

    try {
        const res = await fetch('/usuarios');
        usuariosCache = await res.json();

        if (usuariosCache.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" class="loading">No hay usuarios registrados.</td></tr>';
            return;
        }

        tbody.innerHTML = '';

        usuariosCache.forEach(u => {
            const tr = document.createElement('tr');

            tr.innerHTML = `
                <td><b>#${u.id}</b></td>
                <td>${u.email}</td>
                <td><span style="color: var(--accent-gold); font-weight: 600; text-transform: uppercase; font-size: 0.8rem;">${u.rol}</span></td>
                <td style="display: flex; gap: 6px;">
                    <button class="btn-secondary" style="padding: 4px 8px; font-size: 0.75rem;" onclick="prepararEdicionUsuario(${u.id})">Editar Rol</button>
                </td>
            `;

            tbody.appendChild(tr);
        });

    } catch (error) {
        console.error('Error al cargar usuarios:', error);
        tbody.innerHTML = '<tr><td colspan="4" class="loading" style="color: var(--error-red);">Error al obtener lista de usuarios.</td></tr>';
    }
}

// 2. Crear o actualizar un usuario/rol desde el Admin
async function guardarUsuarioAdmin(e) {
    e.preventDefault();

    const id = document.getElementById('user-manage-id').value;
    const email = document.getElementById('manage-email').value.trim();
    const password = document.getElementById('manage-password').value;
    const rol = document.getElementById('manage-rol').value;

    const payload = { email, rol };
    if (password) payload.password_hash = password;

    const url = id ? `/usuarios/${id}` : '/usuarios';
    const method = id ? 'PUT' : 'POST';

    try {
        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await res.json();

        if (!res.ok) {
            alert(data.error || 'Error al guardar usuario.');
            return;
        }

        alert(data.mensaje || 'Usuario guardado con éxito.');
        document.getElementById('user-manage-id').value = '';
        document.getElementById('form-usuario').reset();
        cargarUsuarios();

    } catch (error) {
        console.error('Error al guardar usuario:', error);
        alert('Error de conexión con el servidor.');
    }
}

// 3. Cargar datos en el formulario
window.prepararEdicionUsuario = (id) => {
    const u = usuariosCache.find(usr => usr.id === id);
    if (!u) return;

    document.getElementById('user-manage-id').value = u.id;
    document.getElementById('manage-email').value = u.email;
    document.getElementById('manage-rol').value = u.rol;
    document.getElementById('manage-password').value = ''; // Se deja vacío a menos que quiera cambiarse
};