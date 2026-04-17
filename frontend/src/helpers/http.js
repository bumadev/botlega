import { messageSuccess, messageError } from './notifications';

const DEFAULTS = {
    successMessage: 'Solicitud procesada exitosamente',
    errorMessage: 'Ocurrió un error al intentar procesar la solicitud',
    networkErrorMessage: 'Sin conexión. Verifica tu red e intenta de nuevo.',
};

/** Axios cancels with CanceledError; native fetch uses AbortError */
function isAbortError(e) {
    return e?.code === 'ERR_CANCELED' || e?.name === 'AbortError' || e?.name === 'CanceledError';
}

/**
 * Classifies an error by HTTP status for conditional handling upstream.
 * @returns {'network'|'auth'|'validation'|'server'|'client'}
 */
export function classifyError(e) {
    const status = e?.response?.status;
    if (!status) return 'network';
    if (status === 401 || status === 403) return 'auth';
    if (status === 422) return 'validation';
    if (status >= 500) return 'server';
    return 'client';
}

/**
 * Centralized HTTP request wrapper with notifications, error classification,
 * cancellation support, and automatic loading-state management.
 *
 * @param {() => Promise} fn - Factory that returns an Axios (or fetch) promise
 * @param {object}  [opts]
 * @param {boolean} [opts.notify=true]         – Show success notification on write operations
 * @param {string}  [opts.successMessage]      – Override success notification text
 * @param {string}  [opts.errorMessage]        – Override error notification text
 * @param {import('vue').Ref<boolean>} [opts.loading] – Vue ref toggled during the request
 *
 * @returns {Promise<{ data: *, error: Error|false, kind: string|null }>}
 *   data  – unwrapped payload (response.data.data), or null on error
 *   error – the caught error, or false on success
 *   kind  – error classification string, or null on success
 */
export async function request(fn, opts = {}) {
    const {
        notify = true,
        successMessage,
        errorMessage,
    } = opts;

    let data = null;
    let error = false;
    let kind = null;

    try {
        const response = await fn();
        const method = response?.config?.method?.toLowerCase();
        const isWrite = method && method !== 'get';
        const body = response?.data ?? {};

        // Treat an explicit `success: false` from the API as a thrown error
        if (body.success === false) {
            const apiError = new Error(body.message ?? DEFAULTS.errorMessage);
            apiError.response = response;
            throw apiError;
        }

        // Unwrap the API envelope: prefer body.data, fall back to the full body
        data = body.data !== undefined ? body.data : body;

        if (isWrite && notify) {
            messageSuccess(successMessage ?? body.message ?? DEFAULTS.successMessage);
        }
    } catch (e) {
        // Cancelled requests are silent — no notification, no error state
        if (isAbortError(e)) return { data: null, error: e, kind: 'canceled' };

        error = e;
        kind = classifyError(e);

        const fallback = kind === 'network' ? DEFAULTS.networkErrorMessage : DEFAULTS.errorMessage;
        messageError(errorMessage ?? e?.response?.data?.message ?? e?.message ?? fallback);
    }

    return { data, error, kind };
}
