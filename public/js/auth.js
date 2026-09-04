// ruta: public/js/auth.js
// Funciones globales expuestas al window
window.abrirModalAuth = () => {
    const modalAuth = document.getElementById('modal-auth');
    const authMessage = document.getElementById('auth-message');
    if (!modalAuth) return;

    if (authMessage) {
        authMessage.textContent = '';
        authMessage.className = 'auth-message';
    }
    modalAuth.classList.add('active');
};

function cerrarModalAuth() {
    const modalAuth = document.getElementById('modal-auth');
    if (modalAuth) modalAuth.classList.remove('active');
}

// Inicialización de eventos
function inicializarAuth() {
    const btnOpenAuth = document.getElementById('btn-open-auth');
    const btnCloseModal = document.getElementById('btn-close-modal');

    const tabLogin = document.getElementById('tab-login');
    const tabRegister = document.getElementById('tab-register');
    const formLogin = document.getElementById('form-login');
    const formRegister = document.getElementById('form-register');
    const authMessage = document.getElementById('auth-message');

    // Apertura y cierre del modal
    if (btnOpenAuth) btnOpenAuth.addEventListener('click', window.abrirModalAuth);
    if (btnCloseModal) btnCloseModal.addEventListener('click', cerrarModalAuth);

    // Alternar Solapas (Tabs) Ingresar / Registrarse
    if (tabLogin && tabRegister) {
        tabLogin.addEventListener('click', () => {
            tabLogin.classList.add('active');
            tabRegister.classList.remove('active');
            formLogin.classList.remove('hidden');
            formRegister.classList.add('hidden');
            if (authMessage) authMessage.textContent = '';
        });

        tabRegister.addEventListener('click', () => {
            tabRegister.classList.add('active');
            tabLogin.classList.remove('active');
            formRegister.classList.remove('hidden');
            formLogin.classList.add('hidden');
            if (authMessage) authMessage.textContent = '';
        });
    }

    // Petición de Login
    if (formLogin) {
        // Petición de Login Correcta
        formLogin.addEventListener('submit', async (e) => {
            e.preventDefault();
            authMessage.textContent = '';

            const email = document.getElementById('login-email').value.trim();
            const password = document.getElementById('login-password').value;

            try {
                // Petición POST directa con credenciales puntuales
                const res = await fetch('/auth', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });

                const data = await res.json();

                if (!res.ok) {
                    authMessage.className = 'auth-message error';
                    authMessage.textContent = data.error || 'Error al iniciar sesión.';
                    return;
                }

                // Guardar sesión retornada por el servidor
                localStorage.setItem('usuarioSesion', JSON.stringify(data.usuario));

                authMessage.className = 'auth-message success';
                authMessage.textContent = '¡Sesión iniciada! Redirigiendo...';

                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1000);

            } catch (error) {
                console.error('Error de conexión:', error);
                authMessage.className = 'auth-message error';
                authMessage.textContent = 'Error al conectar con el servidor.';
            }
        });
    }

    // Botones para ver / ocultar contraseña (Icono Ojo)
    document.querySelectorAll('.btn-toggle-password').forEach(btn => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('data-target');
            const input = document.getElementById(targetId);
            if (!input) return;

            const esPassword = input.type === 'password';
            input.type = esPassword ? 'text' : 'password';
            btn.textContent = esPassword ? '🙈' : '👁️';
            btn.title = esPassword ? 'Ocultar contraseña' : 'Ver contraseña';
        });
    });

    // Petición de Registro
    if (formRegister) {
        formRegister.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (authMessage) authMessage.textContent = '';

            const nombre = document.getElementById('reg-nombre').value.trim();
            const apellido = document.getElementById('reg-apellido').value.trim();
            const telefono = document.getElementById('reg-telefono').value.trim();
            const email = document.getElementById('reg-email').value.trim();
            const password = document.getElementById('reg-password').value;
            const confirmPassword = document.getElementById('reg-confirm-password').value;

            // Validación de confirmación de contraseñas
            if (password !== confirmPassword) {
                authMessage.className = 'auth-message error';
                authMessage.textContent = 'Las contraseñas no coinciden. Por favor verifícalas.';
                return;
            }

            // Validación de longitud mínima
            if (password.length < 6) {
                authMessage.className = 'auth-message error';
                authMessage.textContent = 'La contraseña debe tener al menos 6 caracteres.';
                return;
            }

            const nuevoUsuario = {
                nombre,
                apellido,
                telefono,
                email,
                password: password,
                rol: 'cliente'
            };

            try {
                const res = await fetch('/usuarios', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(nuevoUsuario)
                });

                const data = await res.json();

                if (!res.ok) {
                    authMessage.className = 'auth-message error';
                    authMessage.textContent = data.error || 'No se pudo crear la cuenta.';
                    return;
                }

                authMessage.className = 'auth-message success';
                authMessage.textContent = '¡Cuenta creada con éxito! Inicia sesión para ingresar.';

                formRegister.reset();

                setTimeout(() => { if (tabLogin) tabLogin.click(); }, 1500);

            } catch (error) {
                console.error('Error en registro:', error);
                authMessage.className = 'auth-message error';
                authMessage.textContent = 'Error al conectar con el servidor.';
            }
        });
    }
}

// Control de carga seguro (Soporta defer o carga tardía)
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', inicializarAuth);
} else {
    inicializarAuth();
}