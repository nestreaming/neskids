const PLAYLIST_ID = "PLUsxOK5F7RIA";
const TEMPO_OCULTAR_MS = 3000;

let player;
let bufferNumero = "";
let timerBuffer = null;
let timerOcultarUI = null;
let bloqueioAtivo = true;
let mouseSobreControles = false;

const statusDicaEl = document.getElementById("statusDica");
const guardEl = document.getElementById("focusGuard");
const btnMute = document.getElementById("btnMute");
const btnToggleControls = document.getElementById("btnToggleControls");
const controlsOverlayEl = document.getElementById("controlsOverlay");
const controlsBarEl = document.getElementById("controlsBar");

const tag = document.createElement("script");
tag.src = "https://www.youtube.com/iframe_api";
document.body.appendChild(tag);

function getBotoesControles() {
  return Array.from(
    controlsBarEl.querySelectorAll("a.btn-link, button")
  ).filter((el) => el.offsetParent !== null);
}

function focarPrimeiroBotao() {
  const botoes = getBotoesControles();
  if (botoes.length > 0) {
    botoes[0].focus();
  }
}

function abrirControles(agendarAutoOcultar = true, focarBotao = false) {
  document.body.classList.remove("controls-hidden");
  clearTimeout(timerOcultarUI);

  if (focarBotao) {
    requestAnimationFrame(() => focarPrimeiroBotao());
  }

  if (agendarAutoOcultar && !mouseSobreControles) {
    timerOcultarUI = setTimeout(() => {
      if (!mouseSobreControles) {
        document.body.classList.add("controls-hidden");
      }
    }, TEMPO_OCULTAR_MS);
  }
}

function alternarControles() {
  const estaOculto = document.body.classList.contains("controls-hidden");
  if (estaOculto) {
    abrirControles(true, true);
  } else {
    clearTimeout(timerOcultarUI);
    document.body.classList.add("controls-hidden");
    garantirFocoNaPagina();
  }
}

controlsOverlayEl.addEventListener("mouseenter", () => {
  mouseSobreControles = true;
  abrirControles(false);
});

controlsOverlayEl.addEventListener("mouseleave", () => {
  mouseSobreControles = false;
  if (!document.body.classList.contains("controls-hidden")) {
    abrirControles(true);
  }
});

btnToggleControls.addEventListener("click", alternarControles);

function atualizarBotaoSom() {
  if (!player) return;
  btnMute.textContent = player.isMuted() ? "🔇 Som: OFF (Mudo)" : "🔊 Som: ON";
}

function garantirFocoNaPagina(manterElementoAtivo = false) {
  if (!manterElementoAtivo && document.activeElement && typeof document.activeElement.blur === "function") {
    document.activeElement.blur();
  }
  window.focus();
}

function iniciarAutoplayComFallback() {
  if (!player) return;
  player.playVideo();

  setTimeout(() => {
    const estado = player.getPlayerState();
    if (estado !== YT.PlayerState.PLAYING) {
      player.mute();
      player.playVideo();
      atualizarBotaoSom();
      statusDicaEl.textContent = "Iniciado em modo mudo. Digite um número ou ative o som.";
    } else {
      atualizarBotaoSom();
      statusDicaEl.textContent = "Reproduzindo! Digite o número do vídeo ou use as setas nos botões.";
    }
    garantirFocoNaPagina();
  }, 800);
}

function onYouTubeIframeAPIReady() {
  player = new YT.Player("player", {
    width: "100%",
    height: "100%",
    playerVars: {
      listType: "playlist",
      list: PLAYLIST_ID,
      autoplay: 1,
      rel: 0
    },
    events: {
      onReady: () => {
        iniciarAutoplayComFallback();
        abrirControles(true);
      },
      onStateChange: (event) => {
        if (event.data === YT.PlayerState.PLAYING) {
          atualizarBotaoSom();
        }
      }
    }
  });
}

function irParaNumero(numStr) {
  const numero = parseInt(numStr, 10);
  if (!player || isNaN(numero) || numero < 1) return;
  player.playVideoAt(numero - 1);
  statusDicaEl.textContent = `Tocando vídeo #${numero} • Digite outro número para trocar.`;
  garantirFocoNaPagina();
  abrirControles(true);
}

guardEl.addEventListener("mousedown", (e) => {
  e.preventDefault();
  garantirFocoNaPagina();
  abrirControles(true);
});

document.getElementById("btnPrev").addEventListener("click", () => {
  player?.previousVideo();
  abrirControles(true);
});

document.getElementById("btnNext").addEventListener("click", () => {
  player?.nextVideo();
  abrirControles(true);
});

document.getElementById("btnPlayPause").addEventListener("click", () => {
  if (!player) return;
  const state = player.getPlayerState();
  if (state === YT.PlayerState.PLAYING) {
    player.pauseVideo();
  } else {
    player.playVideo();
  }
  abrirControles(true);
});

btnMute.addEventListener("click", () => {
  if (!player) return;
  if (player.isMuted()) {
    player.unMute();
  } else {
    player.mute();
  }
  atualizarBotaoSom();
  abrirControles(true);
});

document.getElementById("btnToggleGuard").addEventListener("click", (e) => {
  bloqueioAtivo = !bloqueioAtivo;
  guardEl.style.display = bloqueioAtivo ? "block" : "none";
  e.target.textContent = bloqueioAtivo ? "🛡 Bloqueio de clique: ON" : "🔓 Bloqueio de clique: OFF";
  abrirControles(true);
});

window.addEventListener("mousemove", () => {
  abrirControles(true);
});

window.addEventListener("mousedown", () => {
  abrirControles(true);
});

window.addEventListener("keydown", (e) => {
  const controlesVisiveis = !document.body.classList.contains("controls-hidden");
  const botoes = getBotoesControles();
  const indiceAtual = botoes.indexOf(document.activeElement);

  if (e.key === "ArrowRight" || e.key === "ArrowDown") {
    e.preventDefault();
    abrirControles(true);
    const atualizados = getBotoesControles();
    if (atualizados.length > 0) {
      const proximo = indiceAtual >= 0 ? (indiceAtual + 1) % atualizados.length : 0;
      atualizados[proximo].focus();
    }
    return;
  }

  if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
    e.preventDefault();
    abrirControles(true);
    const atualizados = getBotoesControles();
    if (atualizados.length > 0) {
      const anterior = indiceAtual >= 0
        ? (indiceAtual - 1 + atualizados.length) % atualizados.length
        : atualizados.length - 1;
      atualizados[anterior].focus();
    }
    return;
  }

  if (e.key >= "0" && e.key <= "9") {
    e.preventDefault();
    abrirControles(true);
    bufferNumero += e.key;
    statusDicaEl.textContent = `Selecionando vídeo: ${bufferNumero}`;

    clearTimeout(timerBuffer);
    timerBuffer = setTimeout(() => {
      irParaNumero(bufferNumero);
      bufferNumero = "";
    }, 600);
    return;
  }

  if (e.key === "Enter" && bufferNumero) {
    e.preventDefault();
    clearTimeout(timerBuffer);
    irParaNumero(bufferNumero);
    bufferNumero = "";
    return;
  }

  if (e.key === "Escape" && controlesVisiveis) {
    e.preventDefault();
    clearTimeout(timerOcultarUI);
    document.body.classList.add("controls-hidden");
    garantirFocoNaPagina();
  }
});
