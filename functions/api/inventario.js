export async function onRequest({request,env}) {
const json=(v,status=200)=>Response.json(v,{status,headers:{"Cache-Control":"no-store"}});
if(!env.INVENTARIO)return json({error:"Falta vincular KV INVENTARIO"},503);
if(request.method==="GET"){return json({data:await env.INVENTARIO.get("catalogo","json")});}
if(request.method!=="PUT")return json({error:"Método no permitido"},405);
if(!env.ADMIN_PASSWORD)return json({error:"Falta configurar ADMIN_PASSWORD"},503);
if(request.headers.get("Authorization")!=="Bearer "+env.ADMIN_PASSWORD)return json({error:"Contraseña incorrecta"},401);
try{const {data}=await request.json();if(!Array.isArray(data)||data.length>2000||data.some(p=>!Array.isArray(p)||![-1,0,1,2,3].includes(p[0])||typeof p[1]!=="string"||!(p[2]===null||Number.isFinite(p[2])&&p[2]>=0)||typeof p[3]!=="string"||!(/^(?:assets\/|https:\/\/|data:image\/(?:jpeg|png|webp);base64,|logo-|$)/.test(p[3]))||[5,6].some(i=>p[i]!=null&&(!Number.isInteger(p[i])||p[i]<0))))return json({error:"Datos inválidos"},400);await env.INVENTARIO.put("catalogo",JSON.stringify(data));return json({ok:true});}catch(e){return json({error:"No se pudo guardar"},400);}
}