import { ElNotification } from 'element-plus';

export async function messageSuccess(message = 'Solicitud procesada correctamente', time = 6000) {
    return ElNotification({
        title: 'Mensaje',
        message: message,
        type: 'success',
        duration: time,
    });
}

export async function messageError(message = 'Ocurrió un error al intentar procesar la solicitud', time = 6000) {
    return ElNotification({
        title: 'Mensaje',
        message: message,
        type: 'error',
        duration: time,
    });
}

export async function messageWarning(message = 'Alerta', time = 6000) {
    return ElNotification({
        title: 'Mensaje',
        message: message,
        type: 'warning',
        duration: time,
    });
}