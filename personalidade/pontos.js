// Pontos que se calculam por fórmula: nodo norte médio e Lilith média (apogeu médio da Lua). Fórmulas de Meeus, Astronomical Algorithms.
const mod=a=>((a%360)+360)%360, T=jd=>(jd-2451545)/36525;
export const nodoMedio = jd => { const t=T(jd); return mod(125.0445479-1934.1362891*t+.0020754*t*t+t*t*t/467441); };
/** O apogeu mede-se ao longo da órbita da Lua, por isso passa-se para a eclíptica. */
export const lilitMedia = jd => { const t=T(jd), R=Math.PI/180, ap=83.3532465+4069.0137287*t-.01032*t*t-t*t*t/80053+180, n=nodoMedio(jd), u=(ap-n)*R;
  return mod(n+Math.atan2(Math.sin(u)*Math.cos(5.145*R),Math.cos(u))/R); };
