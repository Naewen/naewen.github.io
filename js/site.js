// Rastro. Sem cookies e sem medição. Tudo funciona, mais simples, sem este arquivo.
const raiz = document.documentElement;
raiz.classList.add("js");
const parado = matchMedia("(prefers-reduced-motion: reduce)");
const $ = (s) => document.querySelector(s);

// Vídeo: toca sozinho só com movimento liberado e fora da economia de dados. As três palavras acompanham a jogada.
const video = $("#gameplay");
if (video) {
  const botao = $("#pausar"), palco = $("#abertura");
  let pediuPausa = parado.matches || navigator.connection?.saveData === true;
  video.removeAttribute("controls"); botao.hidden = false;
  const rotulo = () => { botao.textContent = video.paused ? "Tocar o vídeo" : "Pausar o vídeo"; };
  const tocar = () => video.play().catch(() => {});
  botao.addEventListener("click", () => { pediuPausa = !video.paused; if (pediuPausa) video.pause(); else tocar(); });
  for (const e of ["play", "pause"]) video.addEventListener(e, () => { rotulo(); if (video.paused) delete palco.dataset.fase; });
  video.addEventListener("timeupdate", () => { if (!video.paused) palco.dataset.fase = video.currentTime < 6.5 ? "resolva" : video.currentTime < 9.9 ? "descubra" : "colecione"; });
  rotulo();
  new IntersectionObserver(([v]) => { if (!v.isIntersecting) video.pause(); else if (!pediuPausa) tocar(); }, { threshold: .15 }).observe(video);
}

// A tinta chega na gravura quando ela aparece, como na página de conquistas do jogo.
const gravuras = document.querySelectorAll(".gravura");
if (gravuras.length) {
  const olho = new IntersectionObserver((vistas) => { for (const v of vistas) if (v.isIntersecting) { v.target.classList.add("com-tinta"); olho.unobserve(v.target); } }, { threshold: .45 });
  gravuras.forEach((g) => parado.matches ? g.classList.add("com-tinta") : olho.observe(g));
}
for (const lista of document.querySelectorAll(".bichos")) lista.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  b.setAttribute("aria-pressed", "true");
  const nome = document.createElement("b"), sci = document.createElement("i");
  nome.textContent = b.querySelector("img").alt; sci.textContent = b.dataset.sci; sci.lang = "la";
  lista.nextElementSibling.replaceChildren(nome, " ", sci, document.createElement("br"), b.dataset.traco);
});

// Botão fixo no celular: entre a chamada do topo e o formulário.
const fixo = $("#fixo");
if (fixo) {
  const vendo = new Map();
  const olho = new IntersectionObserver((vistas) => {
    for (const v of vistas) vendo.set(v.target, v.isIntersecting || (v.target.id === "aviso" && v.boundingClientRect.top < 0));
    fixo.classList.toggle("a-vista", ![...vendo.values()].some(Boolean));
  });
  olho.observe($(".chamada .botao")); olho.observe($("#aviso"));
}

// Formulário do Google: nada dele carrega antes de alguém pedir. Sem JavaScript, o botão abre em outra aba.
const cadastro = $("#cadastro"), abrir = $("#abrir-formulario");
if (cadastro && abrir) {
  if (cadastro.hidden && new URLSearchParams(location.search).has("teste")) { cadastro.hidden = false; $("#fechado").hidden = true; }
  const mostra = () => {
    if (cadastro.hidden || !abrir.isConnected) return;
    const quadro = document.createElement("iframe"), fora = document.createElement("p"), link = document.createElement("a");
    quadro.className = "quadro"; quadro.title = "Formulário do Google: avise-me quando o Rastro lançar";
    quadro.src = abrir.href + "?embedded=true";
    let cargas = 0;   // da segunda carga em diante (resposta enviada), o texto do Google fica no topo do quadro
    quadro.addEventListener("load", () => { if (++cargas > 1) quadro.scrollIntoView(); });
    link.href = abrir.href; link.target = "_blank"; link.rel = "noopener"; link.textContent = "Abrir em outra aba";
    fora.append("O formulário não apareceu? ", link);
    abrir.replaceWith(quadro, fora);
  };
  abrir.addEventListener("click", (e) => { e.preventDefault(); mostra(); $(".quadro").focus(); });
  for (const a of document.querySelectorAll('a[href="#aviso"]')) a.addEventListener("click", mostra);
  if (location.hash === "#aviso") mostra();
}

// Demo: no computador, o quadro oficial do itch.io abre no lugar do vídeo, e só com o clique.
// No celular e sem JavaScript, o botão leva à página do jogo no itch.io, onde o progresso dura mais.
const jogar = $("#jogar-demo"), mesa = matchMedia("(min-width: 60rem) and (hover: hover) and (pointer: fine)");
if (jogar) {
  const demo = $("#demo"), fechar = $("#fechar-demo"), coluna = demo.parentElement;
  jogar.addEventListener("click", (e) => {
    if (!mesa.matches || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    let jogo = demo.querySelector("iframe");
    if (!jogo) {
      jogo = document.createElement("iframe"); jogo.title = "Demo do Rastro, no itch.io"; jogo.allow = "fullscreen"; jogo.src = jogar.dataset.demo;
      demo.prepend(jogo); demo.hidden = false; coluna.classList.add("com-demo");
    }
    fechar.focus({ preventScroll: true }); jogo.scrollIntoView();   // o jogo prende o Tab: quem usa teclado começa fora dele
  });
  fechar.addEventListener("click", () => { demo.querySelector("iframe")?.remove(); demo.hidden = true; coluna.classList.remove("com-demo"); jogar.focus(); });
}

// Imprensa: um idioma por vez. Sem JavaScript, os dois aparecem.
const idiomas = $(".idiomas");
if (idiomas) {
  const troca = (l) => {
    for (const s of document.querySelectorAll("[data-idioma]")) s.hidden = s.dataset.idioma !== l;
    for (const b of idiomas.querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.value === l));
  };
  idiomas.hidden = false;
  idiomas.addEventListener("click", (e) => { if (e.target.value) troca(e.target.value); });
  troca(location.hash === "#english" ? "en" : "pt");
}
