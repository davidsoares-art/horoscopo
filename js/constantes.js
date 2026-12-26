// Vocabulário comum da app. Os ids são minúsculas sem acentos e nunca mudam.
export const SIGNOS = [
  ['carneiro', 'Carneiro', '♈', 'fogo', 'cardinal', 'marte', 'marte'],
  ['touro', 'Touro', '♉', 'terra', 'fixo', 'venus', 'venus'],
  ['gemeos', 'Gémeos', '♊', 'ar', 'mutavel', 'mercurio', 'mercurio'],
  ['caranguejo', 'Caranguejo', '♋', 'agua', 'cardinal', 'lua', 'lua'],
  ['leao', 'Leão', '♌', 'fogo', 'fixo', 'sol', 'sol'],
  ['virgem', 'Virgem', '♍', 'terra', 'mutavel', 'mercurio', 'mercurio'],
  ['balanca', 'Balança', '♎', 'ar', 'cardinal', 'venus', 'venus'],
  ['escorpiao', 'Escorpião', '♏', 'agua', 'fixo', 'marte', 'plutao'],
  ['sagitario', 'Sagitário', '♐', 'fogo', 'mutavel', 'jupiter', 'jupiter'],
  ['capricornio', 'Capricórnio', '♑', 'terra', 'cardinal', 'saturno', 'saturno'],
  ['aquario', 'Aquário', '♒', 'ar', 'fixo', 'saturno', 'urano'],
  ['peixes', 'Peixes', '♓', 'agua', 'mutavel', 'jupiter', 'neptuno'],
].map(([id, nome, simbolo, elemento, modo, regenteTradicional, regenteModerno]) =>
  ({ id, nome, simbolo, elemento, modo, regenteTradicional, regenteModerno }));

// peso: usado só nas pontuações de elementos e modos. orbe: fator sobre a orbe do aspeto.
export const PONTOS = [
  ['sol', 'Sol', '☉', 'planeta', 3, 1], ['lua', 'Lua', '☽', 'planeta', 3, 1],
  ['mercurio', 'Mercúrio', '☿', 'planeta', 2, 1], ['venus', 'Vénus', '♀', 'planeta', 2, 1],
  ['marte', 'Marte', '♂', 'planeta', 2, 1], ['jupiter', 'Júpiter', '♃', 'planeta', 1.5, 1],
  ['saturno', 'Saturno', '♄', 'planeta', 1.5, 1], ['urano', 'Úrano', '♅', 'planeta', 1, 1],
  ['neptuno', 'Neptuno', '♆', 'planeta', 1, 1], ['plutao', 'Plutão', '♇', 'planeta', 1, 1],
  ['quiron', 'Quíron', '⚷', 'ponto', 0, .5], ['nodo_norte', 'Nodo Norte', '☊', 'ponto', 0, .5],
  ['nodo_sul', 'Nodo Sul', '☋', 'ponto', 0, 0], ['fortuna', 'Roda da Fortuna', '⊗', 'ponto', 0, .5],
  ['ascendente', 'Ascendente', 'Asc', 'angulo', 3, 1], ['meio_ceu', 'Meio do Céu', 'MC', 'angulo', 1, 1],
].map(([id, nome, simbolo, tipo, peso, orbe]) => ({ id, nome, simbolo, tipo, peso, orbe }));
export const PONTO = Object.fromEntries(PONTOS.map(p => [p.id, p]));
export const SIGNO = Object.fromEntries(SIGNOS.map(s => [s.id, s]));
export const PLANETAS = PONTOS.filter(p => p.tipo === 'planeta').map(p => p.id);

// Orbes predefinidas: 8, 4, 6, 6, 8. Quíron, nodos e Fortuna usam metade.
export const ASPETOS = [
  ['conjuncao', 'conjunção', '☌', 0, 8, 'neutro', false], ['sextil', 'sextil', '⚹', 60, 4, 'harmonioso', false],
  ['quadratura', 'quadratura', '□', 90, 6, 'tenso', false], ['trigono', 'trígono', '△', 120, 6, 'harmonioso', false],
  ['oposicao', 'oposição', '☍', 180, 8, 'tenso', false], ['quincuncio', 'quincúncio', '⚻', 150, 2, 'tenso', true],
  ['semissextil', 'semissextil', '⚺', 30, 1.5, 'neutro', true], ['semiquadratura', 'semiquadratura', '∠', 45, 1.5, 'tenso', true],
  ['sesquiquadratura', 'sesquiquadratura', '⚼', 135, 1.5, 'tenso', true],
].map(([id, nome, simbolo, angulo, orbe, natureza, menor]) => ({ id, nome, simbolo, angulo, orbe, natureza, menor }));
export const ASPETO = Object.fromEntries(ASPETOS.map(a => [a.id, a]));

export const ELEMENTOS = { agua: 'Água', terra: 'Terra', fogo: 'Fogo', ar: 'Ar' };
export const MODOS = { cardinal: 'Cardinal', fixo: 'Fixo', mutavel: 'Mutável' };
export const CASAS = { P: 'Placidus', W: 'Signos inteiros', K: 'Koch', E: 'Casas iguais', O: 'Porfírio', R: 'Regiomontano', C: 'Campano' };

// Dignidades essenciais (domicílio e exaltação); exílio e queda são os signos opostos.
export const DOMICILIO = {
  sol: ['leao'], lua: ['caranguejo'], mercurio: ['gemeos', 'virgem'], venus: ['touro', 'balanca'], marte: ['carneiro', 'escorpiao'],
  jupiter: ['sagitario', 'peixes'], saturno: ['capricornio', 'aquario'], urano: ['aquario'], neptuno: ['peixes'], plutao: ['escorpiao'],
};
export const EXALTACAO = { sol: 'carneiro', lua: 'touro', mercurio: 'virgem', venus: 'peixes', marte: 'capricornio', jupiter: 'caranguejo', saturno: 'balanca' };
export const DIGNIDADES = { domicilio: 'domicílio', exaltacao: 'exaltação', exilio: 'exílio', queda: 'queda' };
export const FASES = ['Lua Nova', 'Lua Crescente', 'Quarto Crescente', 'Gibosa Crescente', 'Lua Cheia', 'Gibosa Minguante', 'Quarto Minguante', 'Lua Minguante (balsâmica)'];
