import {consultaEN} from './services/consultaEN.js'
import {claveII} from './services/biblioteca.js'
import {snapshotEnConexion} from './labo/snapshot.js'
import {leerTablas} from './repositories/evidencias.repository.mjs'
import {leer as notasEN} from './labo/notas-m27b.mjs'
import {asyncHandler} from './utils/async-handler.js'
import * as lectorEN from '../public/js/reader/text.js'
import {validarRemisiones} from '../public/js/lab/entreLibros.js'
import {instalarNotas} from './labo/notas-m27b.mjs'
import {EDUCATION_PILOT as educacionNotas} from '../public/js/bot/educationPilotData.js'
import {instalarPaseos,leer as leerPaseosNotas} from './labo/paseos-m27.mjs'
import {getPool as poolPaseos} from './utils/db.js'
import { servicioCorpus } from './labo/instancia.js';
import { instalarEdicion } from './labo/edicion-m1.js';
import express from 'express';
import path from 'node:path';
import { config } from './config.js';
import { apiRouter, crearApiRouter } from './routes/index.js';
import { errorHandler } from './middleware/error-handler.js';
import { crearLLMRouter } from './llm/routes.js';

export function createApp({ servicioLabo } = {}) {
  const app = express();
  app.disable('x-powered-by');
  // N1-U.22.5f · Límite ampliado únicamente para las copias de las cuatro colecciones.
  app.use('/api/llm/personal-archive', express.json({ limit: '12mb' }));
  app.use(express.json({ limit: '5mb' }));
  // N1-U.17: antes del router general, cuyo final responde 404 para rutas desconocidas.
  app.use('/api/llm', crearLLMRouter({ servicio: servicioLabo }));
  instalarPaseos(app,poolPaseos)
  instalarNotas(app,poolPaseos,educacionNotas,leerPaseosNotas)
  app.get('/api/consulta/EN',asyncHandler(consultaEN(poolPaseos,{
    snapshotEnConexion,leerTablas,notas:notasEN,paseos:leerPaseosNotas,lector:lectorEN,validarRemisiones,claveII
  })))
  app.use('/api', servicioLabo ? crearApiRouter({ servicio: servicioLabo }) : apiRouter);
  instalarEdicion(app, servicioLabo ?? servicioCorpus, config.publicDir);
  app.use(express.static(config.publicDir));
  // Fallback de la SPA compatible con Express 4 y 5.
  app.use((req, res, next) => (req.method === 'GET' || req.method === 'HEAD')
    ? res.sendFile(path.join(config.publicDir, 'index.html')) : next());
  app.use(errorHandler);
  return app;
}
