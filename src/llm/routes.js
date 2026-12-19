import { Router } from 'express';
import { createLLMGateway } from './gateway.js';

export function crearLLMRouter({ servicio, fetchImpl, apiKey, model, sessions }={}) {
  const gateway=createLLMGateway({
    ...(servicio ? {service:servicio} : {}),
    ...(fetchImpl ? {fetchImpl} : {}),
    ...(apiKey !== undefined ? {apiKey} : {}),
    ...(model ? {model} : {}),
    ...(sessions ? {sessions} : {}),
  });
  return Router()
    .get('/session',(req,res)=>gateway.session(req,res))
    .get('/bots',(req,res)=>gateway.botStatus(req,res))
    .post('/bots',(req,res)=>gateway.botRun(req,res))
    .post('/bots/stream',(req,res)=>gateway.botRun(req,res,{playground:true}))
    .post('/chat',(req,res)=>gateway.chat(req,res))
    .post('/paseo/curation',(req,res)=>gateway.curate(req,res))
    .post('/paseo/conclusion',(req,res)=>gateway.conclude(req,res))
    .post('/paseo/passport',(req,res)=>gateway.passport(req,res))
    .post('/personal-archive',(req,res)=>gateway.personalArchive(req,res))
    .post('/chat/stream',(req,res)=>gateway.stream(req,res));
}
