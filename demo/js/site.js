{
const $ = (s, r = document) => r.querySelector(s);
const PRECO = 900;
const real = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const CORES = {
  preto: { nome: 'Preto e Gold', fotos: [['modelo-preto', 'Assinatura Tee preta vestida, vista de frente'], ['detalhe-preto', 'Bordado BNVA dourado sobre malha preta']],
    desc: 'Preta, com o logotipo BNVA bordado em fio dourado na lateral.' },
  branco: { nome: 'Branco e Azul', fotos: [['modelo-branco', 'Assinatura Tee branca vestida, vista de frente'], ['detalhe-branco', 'Bordado BNVA azul sobre malha branca']],
    desc: 'Branca, com o logotipo BNVA bordado em fio azul na lateral.' }
};
const FAIXAS = [
  ['ipanema', 'Ipanema', 'O litoral', 'Homem de costas em uma varanda, olhando a praia de Ipanema ao entardecer'],
  ['angra', 'Angra', 'Hora dourada', 'Bandeira do Brasil na popa de um barco, sol baixo sobre o mar e montanhas'],
  ['niteroi', 'Niterói', 'Forma modernista', 'Curvas brancas e rampa vermelha de um museu modernista sobre a baía'],
  ['rio', 'Rio de Janeiro', 'Do alto', 'Helicóptero pousado em um heliponto com o Corcovado ao fundo']
];

/* Telas: #assinatura e #atendimento trocam de tela, o resto são seções do início */
const base = document.title;
function rota() {
  const h = location.hash.slice(1);
  const v = ['assinatura', 'atendimento'].includes(h) ? h : 'inicio';
  document.querySelectorAll('[data-view]').forEach(e => e.hidden = e.dataset.view !== v);
  document.title = v === 'assinatura' ? 'Assinatura Tee | BNVA' : v === 'atendimento' ? 'Entrega e trocas | BNVA' : base;
  const alvo = v === 'inicio' && h && h !== 'inicio' && document.getElementById(h);
  if (alvo) alvo.scrollIntoView(); else scrollTo({ top: 0, behavior: 'instant' });
  barra();
}

/* Universo */
$('#lista-faixas').innerHTML = FAIXAS.map(([id, lugar, t], i) =>
  `<li><button type="button" id="faixa-${id}" data-i="${i}" aria-pressed="${!i}"><b>${lugar}</b><span>${t}</span></button></li>`).join('');
$('#lista-faixas').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const [id, , , alt] = FAIXAS[b.dataset.i];
  $('#capa').src = `img/${id}-1280.webp`; $('#capa').alt = alt;
  document.querySelectorAll('#lista-faixas button').forEach(x => x.setAttribute('aria-pressed', x === b));
});

/* Produto */
const fc = $('#form-compra');
const cor = () => fc.elements.cor.value, tam = () => fc.elements.tam.value;
function pinta() {
  const c = CORES[cor()];
  $('#galeria').innerHTML = c.fotos.map(([f, alt], i) => `<img src="img/${f}-1280.webp" srcset="img/${f}-640.webp 640w, img/${f}-1280.webp 1280w" sizes="(max-width:760px) 88vw, 58vw" width="1280" height="${i ? 1280 : 1707}" alt="${alt}">`).join('');
  $('#galeria').scrollLeft = 0;
  $('#nome-cor').textContent = c.nome;
  $('#descricao').textContent = c.desc;
  info();
}
function info() {
  $('#barra-info').textContent = `${CORES[cor()].nome}${tam() ? ', ' + tam() : ''}, R$ 900`;
  $('#barra-btn').textContent = tam() ? 'Adicionar' : 'Escolher tamanho';
}
fc.addEventListener('change', e => { if (e.target.name === 'cor') pinta(); else { $('#erro-tam').textContent = ''; info(); } });
document.querySelectorAll('[data-ir-cor]').forEach(a => a.addEventListener('click', () => { $('#cor-' + a.dataset.irCor).checked = true; pinta(); }));

function pedeTamanho() {
  $('#erro-tam').textContent = 'Escolha um tamanho para continuar.';
  $('#campo-tam').scrollIntoView({ block: 'center' }); $('#tam-p').focus({ preventScroll: true });
}
function adiciona() {
  if (!tam()) return pedeTamanho();
  const i = itens.find(x => x.cor === cor() && x.tam === tam());
  if (i) i.q++; else itens.push({ cor: cor(), tam: tam(), q: 1 });
  salva(); abre();
}
fc.addEventListener('submit', e => { e.preventDefault(); adiciona(); });
$('#barra-btn').addEventListener('click', adiciona);

let botaoVisivel = true;
function barra() { $('#barra').hidden = $('[data-view=assinatura]').hidden || botaoVisivel; }
const olho = new IntersectionObserver(([e]) => { botaoVisivel = e.isIntersecting; barra(); });
olho.observe($('#comprar'));

/* Sacola */
const CHAVE = 'bnva-demo-sacola';
let itens = [];
try { const s = JSON.parse(localStorage.getItem(CHAVE)); if (Array.isArray(s)) itens = s.filter(x => CORES[x.cor] && ['P', 'M', 'G', 'GG'].includes(x.tam) && x.q > 0); } catch {}
function salva() { try { localStorage.setItem(CHAVE, JSON.stringify(itens)); } catch {} desenha(); }
function desenha() {
  const n = itens.reduce((s, x) => s + x.q, 0);
  $('#qtd-topo').textContent = n;
  $('#abrir-sacola').setAttribute('aria-label', `Abrir sacola, ${n} ${n === 1 ? 'item' : 'itens'}`);
  $('#vazia').hidden = n > 0; $('#resumo').hidden = !n; $('#msg-fim').textContent = '';
  $('#subtotal').textContent = real(n * PRECO);
  $('#itens').innerHTML = itens.map((x, i) => `<li><img src="img/${CORES[x.cor].fotos[0][0]}-640.webp" alt=""><div><strong>Assinatura Tee</strong><p>${CORES[x.cor].nome}, ${x.tam}</p><p>${real(PRECO)}</p>
    <div class="qtd"><button type="button" data-a="-1" data-i="${i}" aria-label="Diminuir">−</button><output>${x.q}</output><button type="button" data-a="1" data-i="${i}" aria-label="Aumentar">+</button><button type="button" data-a="0" data-i="${i}">Remover</button></div></div></li>`).join('');
}
const dlg = $('#sacola');
const abre = () => { if (!dlg.open) dlg.showModal(); };
$('#abrir-sacola').addEventListener('click', abre);
$('#fechar-sacola').addEventListener('click', () => dlg.close());
dlg.addEventListener('click', e => {
  if (e.target === dlg || e.target.closest('[data-fecha]')) dlg.close();
  const b = e.target.closest('[data-a]'); if (!b) return;
  const x = itens[b.dataset.i], a = +b.dataset.a;
  x.q = a ? x.q + a : 0; itens = itens.filter(y => y.q > 0); salva();
  ($(`[data-i="${b.dataset.i}"][data-a="${b.dataset.a}"]`) || $('#fechar-sacola')).focus();
});
$('#finalizar').addEventListener('click', () => { $('#msg-fim').textContent = 'Demonstração: aqui a loja abre o checkout da Shopify.'; });

/* Circle */
$('#form-circle').addEventListener('submit', e => {
  e.preventDefault();
  const m = $('#email'), ok = m.checkValidity();
  m.setAttribute('aria-invalid', !ok);
  $('#msg-circle').textContent = ok ? 'Demonstração: na loja, o pedido de convite fica registrado aqui.' : 'Confira o e-mail: falta algo como nome@exemplo.com.';
  if (ok) m.value = ''; else m.focus();
});

pinta(); desenha();
addEventListener('hashchange', rota); rota();
}
