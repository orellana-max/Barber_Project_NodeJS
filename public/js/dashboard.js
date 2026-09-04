// Verificar autenticación antes de renderizar
const usuarioGuardado = localStorage.getItem('usuarioSesion');

if (!usuarioGuardado) {
    // Si no hay sesión activa, redirige inmediatamente a la Landing pública
    window.location.href = 'index.html';
}

const usuarioActual = JSON.parse(usuarioGuardado);

document.addEventListener('DOMContentLoaded', () => {
    // Renderizar datos del usuario logueado en la Navbar
    const nameElem = document.getElementById('user-name') || document.getElementById('user-email');
    const rolElem = document.getElementById('user-rol');
    const btnLogout = document.getElementById('btn-logout');

    const nombreAMostrar = usuarioActual.nombre_completo || 
                           (usuarioActual.nombre ? `${usuarioActual.nombre} ${usuarioActual.apellido || ''}`.trim() : null) || 
                           usuarioActual.email;

    if (nameElem) nameElem.textContent = nombreAMostrar;
    if (rolElem) rolElem.textContent = usuarioActual.rol;

    // Si el usuario es cliente, autocompletamos su campo de cliente en el formulario
    // const inputCliente = document.getElementById('cliente');
    // if (inputCliente && usuarioActual.rol === 'cliente') {
    //     inputCliente.value = usuarioActual.email;
    // }

    // Evento de Cierre de Sesión
    if (btnLogout) {
        btnLogout.addEventListener('click', () => {
            localStorage.removeItem('usuarioSesion');
            window.location.href = 'index.html';
        });
    }
});