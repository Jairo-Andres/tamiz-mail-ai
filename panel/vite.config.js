import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const raiz = resolve(import.meta.dirname, '..');

/**
 * El probador usa el mismo código que corre en Apps Script, no una copia:
 * une los archivos puros y los expone como módulo.
 */
function reglasDeAppsScript() {
  const id = 'virtual:tamiz-reglas';
  return {
    name: 'tamiz-reglas',
    resolveId: (x) => (x === id ? '\0' + id : null),
    load(x) {
      if (x !== '\0' + id) return null;
      const archivos = ['Categorias', 'Reglas', 'Enmascarado'].map((n) => resolve(raiz, 'apps-script', n + '.js'));
      archivos.forEach((a) => this.addWatchFile(a));
      return archivos.map((a) => readFileSync(a, 'utf8')).join('\n') +
        '\nexport { CATEGORIAS, detectarSensible, clasificarPorReglas, prepararParaApi, debeArchivar, dominioDe, categoriaPorId, hayIndicioDeProceso };';
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), reglasDeAppsScript()],
  server: { proxy: { '/v1': 'http://localhost:8000' }, fs: { allow: [raiz] } },
});
