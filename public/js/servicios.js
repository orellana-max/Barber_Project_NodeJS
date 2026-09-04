document.addEventListener('DOMContentLoaded', () => {
    cargarServiciosPublicos();
});

async function cargarServiciosPublicos() {
    const listaGrid = document.getElementById('lista-servicios');
    if (!listaGrid) return;

    try {
        const res = await fetch('/servicios');
        const servicios = await res.json();

        listaGrid.innerHTML = '';

        if (servicios.length === 0) {
            listaGrid.innerHTML = '<p class="loading">No hay servicios disponibles.</p>';
            return;
        }

        servicios.forEach(s => {
            const item = document.createElement('div');
            item.className = 'servicio-card-item';
            item.innerHTML = `
                <span class="servicio-nombre">${s.nombre}</span>
                <span class="servicio-precio">$${s.precio.toLocaleString()}</span>
            `;
            listaGrid.appendChild(item);
        });

    } catch (error) {
        console.error('Error al obtener servicios:', error);
        listaGrid.innerHTML = '<p class="loading" style="color: var(--error-red);">Error al cargar servicios.</p>';
    }
}