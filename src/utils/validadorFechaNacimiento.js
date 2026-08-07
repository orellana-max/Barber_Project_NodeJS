// src/utils/validadorFechaNacimiento.js

const validarFechaNacimiento = (fechaStr) => {
    if (!fechaStr) {
        return { valido: false, error: 'La fecha de nacimiento no fue provista.' };
    }

    const fecha = new Date(fechaStr);

    // 1. Validar que la fecha sea válida en JavaScript
    if (isNaN(fecha.getTime())) {
        return { valido: false, error: 'El formato de la fecha de nacimiento no es válido. Usa YYYY-MM-DD.' };
    }

    const hoy = new Date();

    // 2. No se permiten fechas futuras
    if (fecha > hoy) {
        return { valido: false, error: 'La fecha de nacimiento no puede ser una fecha futura.' };
    }

    // 3. Validar edad mínima (ejemplo: 16 años para ingresar al staff)
    let edad = hoy.getFullYear() - fecha.getFullYear();
    const mes = hoy.getMonth() - fecha.getMonth();

    if (mes < 0 || (mes === 0 && hoy.getDate() < fecha.getDate())) {
        edad--;
    }

    if (edad < 16) {
        return { valido: false, error: 'El miembro del staff debe ser mayor de 16 años.' };
    }

    if (edad > 100) {
        return { valido: false, error: 'Por favor, ingresá una fecha de nacimiento válida.' };
    }

    return { valido: true };
};

module.exports = { validarFechaNacimiento };