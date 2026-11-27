// Banco de 5 rodadas sobre o funcionamento das células (dificuldade aumenta na velocidade)
const rodadasCelulas = [
  {
    pergunta: "Qual organela produz energia para a célula funcionar?",
    correta: "Mitocôndria",
    erradas: ["Núcleo", "Vacúolo"],
    explicacaoAcerto: "Isso aí! A mitocôndria faz a respiração celular e gera energia para a célula.",
    explicacaoErro: "Quase! Quem produz energia para a célula é a Mitocôndria."
  },
  {
    pergunta: "Qual parte controla tudo o que a célula faz e guarda o DNA?",
    correta: "Núcleo",
    erradas: ["Ribossomo", "Membrana"],
    explicacaoAcerto: "Muito bem! O núcleo é o centro de comando da célula e protege o DNA.",
    explicacaoErro: "Atenção! O centro de comando que guarda o DNA é o Núcleo."
  },
  {
    pergunta: "Qual estrutura envolve a célula e controla o que entra e sai dela?",
    correta: "Membrana Plasmática",
    erradas: ["Lisossomo", "Cloroplasto"],
    explicacaoAcerto: "Exato! A membrana plasmática funciona como a portaria da célula.",
    explicacaoErro: "Não foi dessa vez! A película que controla entrada e saída é a Membrana Plasmática."
  },
  {
    pergunta: "Qual organela fabrica as proteínas da célula?",
    correta: "Ribossomo",
    erradas: ["Mitocôndria", "Núcleo"],
    explicacaoAcerto: "Perfeito! Os ribossomos são as fábricas de proteínas da célula.",
    explicacaoErro: "Lembre-se: quem fabrica proteínas dentro da célula é o Ribossomo."
  },
  {
    pergunta: "Qual organela faz a digestão e limpeza dentro da célula?",
    correta: "Lisossomo",
    erradas: ["Ribossomo", "Membrana"],
    explicacaoAcerto: "Mandou bem! Os lisossomos digerem substâncias e mantêm a célula limpa.",
    explicacaoErro: "Faltou pouco! Quem cuida da digestão celular é o Lisossomo."
  }
];

// Variáveis principais do estado do jogo
let rodadaAtual = 0;
let pontos = 0;
let vidas = 3;
let faixaJogador = 1; // 0 = esquerda, 1 = meio, 2 = direita
let estadoJogador = "correndo"; // "correndo", "pulando" ou "abaixado"
let jogoRodando = false;
let tempoInicio = 0;
let temporizadorAcao = null;
let idAnimacao = null;
let itensNaPista = [];
let ondaAtual = 0; // 0 = onda de obstáculos para desviar, 1 = onda das organelas para escolher

// Elementos da tela
const textoRodada = document.getElementById("texto-rodada");
const textoPontos = document.getElementById("texto-pontos");
const textoVidas = document.getElementById("texto-vidas");
const textoPergunta = document.getElementById("texto-pergunta");
const areaPista = document.getElementById("area-pista");
const camadaItens = document.getElementById("camada-itens");
const jogadorEl = document.getElementById("jogador");
const estadoJogadorEl = document.getElementById("estado-jogador");

const telaInicio = document.getElementById("tela-inicio");
const telaFeedback = document.getElementById("tela-feedback");
const tituloFeedback = document.getElementById("titulo-feedback");
const mensagemFeedback = document.getElementById("mensagem-feedback");
const telaFim = document.getElementById("tela-fim");
const tituloFim = document.getElementById("titulo-fim");
const resumoFim = document.getElementById("resumo-fim");

// Atualiza o placar no topo
function atualizarPlacar() {
  textoRodada.textContent = `${Math.min(rodadaAtual + 1, 5)}/5`;
  textoPontos.textContent = pontos;
  textoVidas.textContent = vidas > 0 ? "❤️".repeat(vidas) : "💔";
}

// Move o personagem para esquerda ou direita
function moverFaixa(direcao) {
  if (!jogoRodando) return;
  faixaJogador = Math.max(0, Math.min(2, faixaJogador + direcao));
  jogadorEl.classList.remove("faixa-0", "faixa-1", "faixa-2");
  jogadorEl.classList.add(`faixa-${faixaJogador}`);
}

// Faz o personagem pular ou abaixar por um curto tempo
function acaoVertical(novaAcao) {
  if (!jogoRodando) return;
  clearTimeout(temporizadorAcao);
  estadoJogador = novaAcao;
  jogadorEl.classList.remove("pulando", "abaixado");

  if (novaAcao === "pulando") {
    jogadorEl.classList.add("pulando");
    estadoJogadorEl.textContent = "PULANDO";
  } else if (novaAcao === "abaixado") {
    jogadorEl.classList.add("abaixado");
    estadoJogadorEl.textContent = "ABAIXADO";
  }

  temporizadorAcao = setTimeout(() => {
    estadoJogador = "correndo";
    jogadorEl.classList.remove("pulando", "abaixado");
    estadoJogadorEl.textContent = "CORRENDO";
  }, 850);
}

// Cria os itens que descem na pista (obstáculos primeiro, depois organelas)
function criarOndaDeItens() {
  camadaItens.innerHTML = "";
  itensNaPista = [];
  const dadosRodada = rodadasCelulas[rodadaAtual];

  if (ondaAtual === 0) {
    // Onda 0: 2 obstáculos em faixas aleatórias para treinar pulo/abaixar/desvio
    const faixas = [0, 1, 2].sort(() => Math.random() - 0.5);
    const tipos = [
      { tipo: "baixo", texto: "⚠️ Caixa Baixa (Pule!)", classe: "item-obstaculo-baixo" },
      { tipo: "alto", texto: "⚡ Laser Alto (Abaixe!)", classe: "item-obstaculo-alto" }
    ];

    for (let i = 0; i < 2; i++) {
      const el = document.createElement("div");
      el.className = `item-pista ${tipos[i].classe}`;
      el.textContent = tipos[i].texto;
      el.style.left = `${faixas[i] * 33.33 + 16.66}%`;
      el.style.top = "-55px";
      camadaItens.appendChild(el);

      itensNaPista.push({
        elemento: el,
        faixa: faixas[i],
        y: -55,
        categoria: "obstaculo",
        subtipo: tipos[i].tipo
      });
    }
  } else {
    // Onda 1: As 3 opções de organelas descendo nas 3 pistas
    const opcoes = [
      { texto: dadosRodada.correta, correta: true },
      { texto: dadosRodada.erradas[0], correta: false },
      { texto: dadosRodada.erradas[1], correta: false }
    ].sort(() => Math.random() - 0.5);

    opcoes.forEach((opcao, indiceFaixa) => {
      const el = document.createElement("div");
      el.className = "item-pista item-organela";
      el.textContent = opcao.texto;
      el.style.left = `${indiceFaixa * 33.33 + 16.66}%`;
      el.style.top = "-55px";
      camadaItens.appendChild(el);

      itensNaPista.push({
        elemento: el,
        faixa: indiceFaixa,
        y: -55,
        categoria: "organela",
        correta: opcao.correta
      });
    });
  }
}

// Inicia uma rodada
function iniciarRodada() {
  if (vidas <= 0 || rodadaAtual >= rodadasCelulas.length) {
    finalizarJogo();
    return;
  }

  ondaAtual = 0;
  atualizarPlacar();
  textoPergunta.textContent = rodadasCelulas[rodadaAtual].pergunta;
  telaFeedback.classList.add("oculto");
  jogoRodando = true;
  criarOndaDeItens();
  idAnimacao = requestAnimationFrame(loopDoJogo);
}

// Mostra a explicação curta após acertar ou errar
function mostrarFeedback(acertou, textoExplicacao) {
  jogoRodando = false;
  cancelAnimationFrame(idAnimacao);
  camadaItens.innerHTML = "";
  atualizarPlacar();

  tituloFeedback.textContent = acertou ? "✅ Acertou! (+200 pts)" : "❌ Ops! Perdeu 1 vida";
  tituloFeedback.style.color = acertou ? "var(--cor-acerto)" : "var(--cor-erro)";
  mensagemFeedback.textContent = textoExplicacao;
  telaFeedback.classList.remove("oculto");
}

// Loop principal de movimento dos itens
function loopDoJogo() {
  if (!jogoRodando) return;

  // A velocidade aumenta aos poucos a cada rodada
  const velocidade = 2.1 + rodadaAtual * 0.35;
  const alturaPista = areaPista.clientHeight;
  const linhaColisaoMin = alturaPista - 85;
  const linhaColisaoMax = alturaPista - 25;

  let todosSairam = true;

  for (const item of itensNaPista) {
    item.y += velocidade;
    item.elemento.style.top = `${item.y}px`;

    if (item.y <= alturaPista) {
      todosSairam = false;
    }

    // Verifica se o item chegou na altura do jogador na mesma faixa
    if (!item.avaliado && item.faixa === faixaJogador && item.y >= linhaColisaoMin && item.y <= linhaColisaoMax) {
      item.avaliado = true;
      const dadosRodada = rodadasCelulas[rodadaAtual];

      if (item.categoria === "obstaculo") {
        // Verifica se pulou o baixo ou abaixou no alto
        const desviouCerto =
          (item.subtipo === "baixo" && estadoJogador === "pulando") ||
          (item.subtipo === "alto" && estadoJogador === "abaixado");

        if (!desviouCerto) {
          vidas--;
          const dicaDesvio = item.subtipo === "baixo"
            ? "Você bateu na caixa baixa! Use o botão Pular para passar por cima."
            : "Você bateu no laser alto! Use o botão Abaixar para passar por baixo.";
          mostrarFeedback(false, dicaDesvio);
          return;
        }
      } else if (item.categoria === "organela") {
        if (item.correta) {
          pontos += 200;
          rodadaAtual++;
          mostrarFeedback(true, dadosRodada.explicacaoAcerto);
        } else {
          vidas--;
          rodadaAtual++;
          mostrarFeedback(false, dadosRodada.explicacaoErro);
        }
        return;
      }
    }
  }

  // Se passou da onda de obstáculos sem bater, lança a onda das organelas
  if (todosSairam) {
    if (ondaAtual === 0) {
      ondaAtual = 1;
      criarOndaDeItens();
    } else {
      // Se deixou passar todas as organelas sem pegar nenhuma
      vidas--;
      const dadosRodada = rodadasCelulas[rodadaAtual];
      rodadaAtual++;
      mostrarFeedback(false, `Você deixou a organela passar! ${dadosRodada.explicacaoErro}`);
      return;
    }
  }

  idAnimacao = requestAnimationFrame(loopDoJogo);
}

// Encerra o jogo e avisa o portal
function finalizarJogo() {
  jogoRodando = false;
  cancelAnimationFrame(idAnimacao);
  const tempoTotalMs = Date.now() - tempoInicio;
  const venceu = pontos >= 1000 && vidas > 0;

  tituloFim.textContent = venceu ? "🏆 Vitória no Laboratório!" : "🔬 Fim da Corrida!";
  resumoFim.textContent = venceu
    ? `Parabéns! Você alcançou ${pontos} pontos e dominou as organelas da célula!`
    : `Você fez ${pontos} de 1000 pontos. Tente novamente para completar todas as missões!`;

  telaFim.classList.remove("oculto");

  // Envia resultado para o portal conforme o contrato
  window.parent.postMessage(
    {
      type: "vrgame:finish",
      score: pontos,
      maxScore: 1000,
      timeMs: tempoTotalMs,
      detail: { jogo: "lab-run" }
    },
    "*"
  );
}

// Começa ou reinicia uma partida do zero
function comecarPartida() {
  rodadaAtual = 0;
  pontos = 0;
  vidas = 3;
  faixaJogador = 1;
  estadoJogador = "correndo";
  jogadorEl.className = "jogador faixa-1";
  estadoJogadorEl.textContent = "CORRENDO";
  tempoInicio = Date.now();

  telaInicio.classList.add("oculto");
  telaFim.classList.add("oculto");
  iniciarRodada();
}

// Eventos dos botões da tela
document.getElementById("btn-iniciar").addEventListener("click", comecarPartida);
document.getElementById("btn-proximo").addEventListener("click", iniciarRodada);
document.getElementById("btn-reiniciar").addEventListener("click", comecarPartida);

document.getElementById("btn-esquerda").addEventListener("click", () => moverFaixa(-1));
document.getElementById("btn-direita").addEventListener("click", () => moverFaixa(1));
document.getElementById("btn-pular").addEventListener("click", () => acaoVertical("pulando"));
document.getElementById("btn-abaixar").addEventListener("click", () => acaoVertical("abaixado"));

// Controles no teclado (setas ou WASD)
window.addEventListener("keydown", (evento) => {
  if (evento.key === "ArrowLeft" || evento.key === "a" || evento.key === "A") {
    moverFaixa(-1);
  } else if (evento.key === "ArrowRight" || evento.key === "d" || evento.key === "D") {
    moverFaixa(1);
  } else if (evento.key === "ArrowUp" || evento.key === "w" || evento.key === "W") {
    acaoVertical("pulando");
  } else if (evento.key === "ArrowDown" || evento.key === "s" || evento.key === "S") {
    acaoVertical("abaixado");
  }
});

// Alternar tema claro/escuro manualmente
document.getElementById("btn-tema").addEventListener("click", () => {
  const temaAtual = document.documentElement.getAttribute("data-theme");
  document.documentElement.setAttribute("data-theme", temaAtual === "dark" ? "light" : "dark");
  notificarAltura();
});

// Contrato de comunicação com o portal
function notificarAltura() {
  const altura = document.documentElement.scrollHeight;
  window.parent.postMessage({ type: "vrgame:resize", height: altura }, "*");
}

window.addEventListener("message", (evento) => {
  const dados = evento.data;
  if (!dados || typeof dados !== "object") return;

  if (dados.type === "vrgame:theme") {
    const tema = dados.theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", tema);
    notificarAltura();
  }

  if (dados.type === "vrgame:fullscreen") {
    if (dados.fullscreen && !document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else if (!dados.fullscreen && document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
    notificarAltura();
  }
});

window.addEventListener("resize", notificarAltura);

window.addEventListener("load", () => {
  window.parent.postMessage({ type: "vrgame:ready" }, "*");
  notificarAltura();
});