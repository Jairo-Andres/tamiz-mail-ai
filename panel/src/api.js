export class SinSesion extends Error {}

export async function api(ruta, metodo = 'GET', datos) {
  let r;
  try {
    r = await fetch('/v1' + ruta, {
      method: metodo,
      headers: datos ? { 'Content-Type': 'application/json' } : undefined,
      body: datos ? JSON.stringify(datos) : undefined,
    });
  } catch {
    throw new Error('No hay conexión con el servicio. Revisa tu red y vuelve a intentarlo.');
  }
  if (r.status === 204) return null;
  const cuerpo = await r.json().catch(() => ({}));
  if (r.status === 401 && ruta !== '/login') throw new SinSesion('La sesión terminó');
  if (!r.ok) throw new Error(typeof cuerpo.detail === 'string' ? cuerpo.detail : 'El servicio no pudo completar la acción.');
  return cuerpo;
}

export const conCuenta = (cuenta, extra = {}) => {
  const p = new URLSearchParams(extra);
  if (cuenta) p.set('account', cuenta);
  const t = p.toString();
  return t ? '?' + t : '';
};

const F = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const D = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const N = new Intl.NumberFormat('es-CO');
export const fecha = (x) => F.format(new Date(x));
export const dia = (x) => D.format(new Date(x + 'T00:00:00Z'));
export const numero = (x) => N.format(x);
export const porciento = (x) => N.format(Math.round(x * 100)) + ' %';
export const segundos = (ms) => (ms === null ? 'Sin datos' : N.format(Math.round(ms / 100) / 10) + ' s');
export const plural = (n, uno, varios) => `${numero(n)} ${n === 1 ? uno : varios}`;

export const ORIGEN = { regla: 'Regla', llm: 'IA', modelo: 'Modelo local', revision: 'Control de seguridad', correccion: 'Corrección' };
