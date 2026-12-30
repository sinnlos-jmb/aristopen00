import {HttpError} from '../utils/http-error.js';
import {loadPublicModule} from '../utils/public-module.js';
import { biblioteca } from '../services/biblioteca.js';
import { getPool } from '../utils/db.js';
import { textoLibro, CLAVE_TEXTO } from '../services/texto.service.js';
import { Router } from 'express';
import { asyncHandler as h } from '../utils/async-handler.js';
import { health } from '../controllers/health.controller.js';
import { getContenido } from '../controllers/contenido.controller.js';
import { faqsRouter } from './faqs.routes.js';
import { userQueriesRouter } from './user-queries.routes.js';
import { trayectosRouter } from './trayectos.routes.js';
import { unidadesRouter, subunidadesRouter } from './unidades.routes.js';
import { notFoundApi } from '../middleware/error-handler.js';
import { crearLaboRouter } from '../labo/routes.js';
import { servicioCorpus } from '../labo/instancia.js';
import { createTreeLayoutsRouter } from './tree-layouts.routes.js';

export const crearApiRouter = ({ servicio = servicioCorpus } = {}) => Router()
  .get('/health', h(health))
  .get('/contenido', h(getContenido))
  .get('/biblioteca', h(biblioteca(getPool,CLAVE_TEXTO,loadPublicModule,HttpError)))
  .get('/biblioteca/EN/:libro', h(biblioteca(getPool,CLAVE_TEXTO,loadPublicModule,HttpError)))
  .get('/texto/EN_libro1_v8.txt', h(textoLibro))
  .use('/labo', crearLaboRouter({ servicio }))
  .use('/faqs', faqsRouter)
  .use('/user-queries', userQueriesRouter)
  .use('/trayectos', trayectosRouter)
  .use('/grafo-disposiciones', createTreeLayoutsRouter())
  .use('/unidades', unidadesRouter)
  .use('/subunidades', subunidadesRouter)
  .use(notFoundApi);

export const apiRouter = crearApiRouter();
