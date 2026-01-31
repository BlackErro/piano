const pianoKeys = document.querySelectorAll(".piano-keys .key");
const volumeSlider = document.querySelector(".volume-slider input");
const keysCheck = document.querySelector(".keys-check input");

let mapedKeys = [];

// Fallback: Sintetizador de áudio (Web Audio API) caso não haja arquivos .wav
const audioContext = new (window.AudioContext || window.webkitAudioContext)();
const noteFrequencies = {
    'a': 261.63, // C4
    'w': 277.18, // C#4
    's': 293.66, // D4
    'e': 311.13, // D#4
    'd': 329.63, // E4
    'f': 349.23, // F4
    't': 369.99, // F#4
    'g': 392.00, // G4
    'y': 415.30, // G#4
    'h': 440.00, // A4
    'u': 466.16, // A#4
    'j': 493.88, // B4
    'k': 523.25, // C5
    'o': 554.37, // C#5
    'l': 587.33, // D5
    'p': 622.25, // D#5
    'ç': 659.25  // E5ç
};

const playSynth = (key) => {
    if (!noteFrequencies[key]) return;
    
    // Resume o contexto se estiver suspenso (necessário em alguns navegadores)
    if (audioContext.state === 'suspended') {
        audioContext.resume();
    }

    const osc = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    osc.type = 'triangle'; // Tipo de onda (sine, square, sawtooth, triangle)
    osc.frequency.value = noteFrequencies[key];
    
    // Configura o volume e o decay (decadência do som)
    const volume = Number(volumeSlider.value);
    gainNode.gain.setValueAtTime(volume, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 1.5);
    
    osc.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    osc.start();
    osc.stop(audioContext.currentTime + 1.5);
};

const playTune = (key) => {
    // Cria uma nova instância de áudio
    let audio = new Audio(`src/tunes/${key}.wav`);
    audio.volume = Number(volumeSlider.value);
    
    // Tenta tocar o arquivo de áudio. Se falhar (erro de carregamento), usa o sintetizador.
    // O evento 'error' no elemento Audio não é capturado por catch() da promise play() em todos os casos de 404,
    // mas o play() rejeita se a fonte não for suportada ou não carregar.
    // Uma abordagem mais segura para detectar 404 é adicionar um listener de erro.
    
    let audioPlayed = false;

    audio.addEventListener('canplaythrough', () => {
        audio.play().catch(e => console.log("Erro ao reproduzir:", e));
        audioPlayed = true;
    });

    audio.addEventListener('error', () => {
        // Se der erro ao carregar o arquivo, toca o sintetizador
        console.log(`Arquivo src/tunes/${key}.wav não encontrado. Usando sintetizador.`);
        playSynth(key);
    });

    // Força um carregamento para disparar erro se não existir
    // Nota: Browsers modernos podem não disparar 'error' imediatamente sem interação.
    // Como fallback imediato, vamos assumir que se não temos o arquivo, o erro ocorre.
    // Para simplificar e garantir som imediato neste exemplo sem arquivos:
    // Vamos chamar o playSynth se o audio.play falhar ou se assumirmos que não há arquivos.
    // Mas para respeitar a estrutura, vamos tentar tocar.
    
    // MUDANÇA DE ESTRATÉGIA PARA O EXEMPLO:
    // Como sabemos que a pasta está vazia agora, o áudio VAI falhar.
    // O evento error é assíncrono.
    // Vamos tentar play() diretamente.
    
    audio.play().catch(() => {
        playSynth(key);
    });

    const clickedKey = document.querySelector(`[data-key="${key}"]`);
    if (clickedKey) {
        clickedKey.classList.add("active");
        setTimeout(() => {
            clickedKey.classList.remove("active");
        }, 150);
    }
};

pianoKeys.forEach((key) => {
    // Adiciona o evento de clique
    key.addEventListener("click", () => playTune(key.dataset.key));
    // Adiciona a tecla à lista de teclas permitidas
    mapedKeys.push(key.dataset.key);
});

document.addEventListener("keydown", (e) => {
    // Verifica se a tecla pressionada está mapeada
    // Transforma para minúscula para garantir compatibilidade
    const key = e.key.toLowerCase();
    
    if(mapedKeys.includes(key)) {
        playTune(key);
    }
});

const handleVolume = (e) => {
    // Apenas atualiza o valor visual ou armazena se necessário
    // O volume é lido no momento do playTune
    // Poderíamos armazenar em uma variável global se quiséssemos evitar ler o DOM toda vez
    // Mas ler do input é rápido o suficiente.
    console.log("Volume definido para:", e.target.value);
}

const showHideKeys = () => {
    pianoKeys.forEach(key => key.classList.toggle("hide"));
}

volumeSlider.addEventListener("input", handleVolume);
keysCheck.addEventListener("click", showHideKeys);
