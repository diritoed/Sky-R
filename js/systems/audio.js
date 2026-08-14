/*
    Audio de la experiencia: la canción
    ambiental real (assets/music/ambiente.mpeg)
    para la intro y la constelación, más
    algunos efectos puntuales sintetizados
    (Web Audio API).

    El contexto de audio solo puede sonar
    después de una interacción real del
    usuario (política de los navegadores),
    por eso unlockAudio() se llama en el
    primer clic/tecla de la página.
*/

let audioCtx = null;
let masterGain = null;


function ensureContext(){

    if(audioCtx){

        return audioCtx;

    }

    const Ctx = window.AudioContext || window.webkitAudioContext;

    if(!Ctx){

        return null;

    }

    audioCtx = new Ctx();

    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.5;
    masterGain.connect(audioCtx.destination);

    return audioCtx;

}


export function unlockAudio(){

    const ctx = ensureContext();

    if(ctx && ctx.state === "suspended"){

        ctx.resume().catch(()=>{});

    }

}


/*
    Canción ambiental: "ambiente.mpeg" tiene
    voz en algunos tramos, así que solo se
    reproducen los pasajes instrumentales
    (en segundos). Al acercarse al final de
    un tramo, salta al siguiente sin pasar
    por la parte cantada; al terminar el
    último, vuelve al primero.
*/

const AMBIENT_SRC = "assets/music/ambiente.mpeg";
const AMBIENT_VOLUME = 0.35;
const SEGMENT_SKIP_MARGIN = 0.2;

const AMBIENT_SEGMENTS = [
    { start: 0,   end: 40  },
    { start: 60,  end: 175 },
    { start: 195, end: 280 }
];

let ambientEl = null;
let ambientSegmentIndex = 0;
let ambientFadeTimer = null;


function fadeElementVolume(el, target, seconds, onDone){

    clearInterval(ambientFadeTimer);

    const steps = Math.max(1, Math.round(seconds*20));
    const start = el.volume;
    const delta = target-start;
    let step = 0;

    ambientFadeTimer = setInterval(()=>{

        step++;
        el.volume = Math.min(1, Math.max(0, start + delta*(step/steps)));

        if(step >= steps){

            clearInterval(ambientFadeTimer);
            ambientFadeTimer = null;
            onDone?.();

        }

    }, (seconds*1000)/steps);

}


function handleAmbientTimeUpdate(){

    if(!ambientEl){

        return;

    }

    const segment = AMBIENT_SEGMENTS[ambientSegmentIndex];

    if(ambientEl.currentTime >= segment.end-SEGMENT_SKIP_MARGIN){

        ambientSegmentIndex = (ambientSegmentIndex+1) % AMBIENT_SEGMENTS.length;
        ambientEl.currentTime = AMBIENT_SEGMENTS[ambientSegmentIndex].start;

    }

}


export function startAmbient(){

    if(ambientEl){

        return;

    }

    ambientEl = new Audio(AMBIENT_SRC);
    ambientEl.loop = false;
    ambientEl.volume = 0;

    ambientSegmentIndex = 0;
    ambientEl.currentTime = AMBIENT_SEGMENTS[0].start;

    ambientEl.addEventListener("timeupdate", handleAmbientTimeUpdate);
    ambientEl.play().catch(()=>{});

    fadeElementVolume(ambientEl, AMBIENT_VOLUME, 3);

}


export function stopAmbient(fadeSeconds=1.5){

    if(!ambientEl){

        return;

    }

    const el = ambientEl;
    ambientEl = null;

    fadeElementVolume(el, 0, fadeSeconds, ()=>{

        el.pause();
        el.removeEventListener("timeupdate", handleAmbientTimeUpdate);
        el.src = "";

    });

}


/*
    Efectos puntuales.
*/

export function playChime(freq=880, duration=0.5, volume=0.16){

    const ctx = ensureContext();

    if(!ctx){

        return;

    }

    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = freq;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(volume, ctx.currentTime+0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime+duration);

    osc.connect(gain);
    gain.connect(masterGain);

    osc.start();
    osc.stop(ctx.currentTime+duration+0.05);

}


export function playChord(freqs, duration=1.2, volume=0.12){

    freqs.forEach(freq => playChime(freq, duration, volume));

}


export function playWhoosh(duration=0.6, volume=0.14){

    const ctx = ensureContext();

    if(!ctx){

        return;

    }

    const bufferSize = Math.max(1, Math.floor(ctx.sampleRate*duration));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for(let i=0;i<bufferSize;i++){

        data[i] = (Math.random()*2-1) * (1-i/bufferSize);

    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(500, ctx.currentTime);
    filter.frequency.linearRampToValueAtTime(1400, ctx.currentTime+duration);
    filter.Q.value = 0.8;

    const gain = ctx.createGain();
    gain.gain.value = volume;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);

    noise.start();

}
