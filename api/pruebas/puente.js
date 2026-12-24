// Ejecuta el Apps Script real con un correo y reenvía sus peticiones a Python por la salida estándar.
const { crearEntorno } = require('../../apps-script/pruebas/google_falso.js');
const { correo, categoria } = JSON.parse(process.argv[2]);
const pedidos = [];
const e = crearEntorno([correo], {
  api: (url, op) => {
    const ruta = new URL(url).pathname;
    const datos = op.payload ? JSON.parse(op.payload) : null;
    pedidos.push({ ruta, metodo: op.method.toUpperCase(), cuerpo: op.payload || '', cabeceras: op.headers });
    if (ruta === '/v1/classify') {
      return { codigo: 200, datos: { results: datos.items.map((i) => ({ thread_hash: i.thread_hash, status: categoria === 'no_se' ? 'review' : 'classified', category: categoria === 'no_se' ? 'por_revisar' : categoria, source: 'llm', reason: 'Prueba' })) } };
    }
    return { codigo: 200, datos: { rules: [], corrections: [], undo_runs: [], retry: [] } };
  },
});
e.props.API_CLAVE = 's'.repeat(40);
for (const [k, v] of Object.entries({ MODO: 'real', USAR_API: 'SI', CUENTA: 'personal', API_URL: 'https://prueba' })) e.configurar(k, v);
e.g.ejecutar();
console.log(JSON.stringify({ etiquetas: [...e.hilos[0]._et], bandeja: e.hilos[0]._bandeja, pedidos }));
