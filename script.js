const PLAYLIST_ID = "COLOQUE_AQUI_O_ID_DA_PLAYLIST";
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

const tag = document.createElement("script");
tag.src = "https://www.youtube.com/iframe_api";
document.body.appendChild(tag);

function abrirControles(agendarAutoOcultar = true) {
  document.body.classList.remove("controls-hidden");
  clearTimeout(timerOcultarUI);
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
    abrirControles(true);
  } else {
    clearTimeout(timerOcultarUI);
    document.body.classList.add("controls-hidden");
  }
  garantirFocoNaPagina();
}

[controlsOverlayEl, btnToggleControls].forEach((el) => {
  el.addEventListener("mouseenter", () => {
    mouseSobreControles = true;
    abrirControles(false);
  });
  el.addEventListener("mouseleave", () => {
    mouseSobreControles = false;
    if (!document.body.classList.contains("controls-hidden")) {
      abrirControles(true);
    }
  });
});

btnToggleControls.addEventListener("click", alternarControles);

function atualizarBotaoSom() {
  if (!player) return;
  btnMute.textContent = player.isMuted() ? "🔇 Som: OFF (Mudo)" : "🔊 Som: ON";
}

function garantirFocoNaPagina() {
  if (document.activeElement && typeof document.activeElement.blur === "function") {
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
      statusDicaEl.textContent = "Reproduzindo! Digite o número do vídeo (1, 2, 10...) e aguarde 0,6s ou aperte Enter.";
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
  garantirFocoNaPagina();
  abrirControles(true);
});

document.getElementById("btnNext").addEventListener("click", () => {
  player?.nextVideo();
  garantirFocoNaPagina();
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
  garantirFocoNaPagina();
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
  garantirFocoNaPagina();
  abrirControles(true);
});

document.getElementById("btnToggleGuard").addEventListener("click", (e) => {
  bloqueioAtivo = !bloqueioAtivo;
  guardEl.style.display = bloqueioAtivo ? "block" : "none";
  e.target.textContent = bloqueioAtivo ? "🛡 Bloqueio de clique: ON" : "🔓 Bloqueio de clique: OFF";
  garantirFocoNaPagina();
  abrirControles(true);
});

window.addEventListener("mousemove", () => {
  abrirControles(true);
});

window.addEventListener("mousedown", () => {
  abrirControles(true);
});

window.addEventListener("keydown", (e) => {
  abrirControles(true);

  if (e.key >= "0" && e.key <= "9") {
    e.preventDefault();
    bufferNumero += e.key;
    statusDicaEl.textContent = `Selecionando vídeo: ${bufferNumero}`;

    clearTimeout(timerBuffer);
    timerBuffer = setTimeout(() => {
      irParaNumero(bufferNumero);
      bufferNumero = "";
    }, 600);
  } else if (e.key === "Enter" && bufferNumero) {
    e.preventDefault();
    clearTimeout(timerBuffer);
    irParaNumero(bufferNumero);
    bufferNumero = "";
  }
});
