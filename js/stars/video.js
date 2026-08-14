import { State } from "../state.js";
import { changeScene } from "../systems/transitions.js";
import { registerStar } from "../systems/constellation.js";
import { drawAmbientStars, roundedRectPath, drawGlow } from "../systems/draw.js";

/*
    Recopilación de videos del juego "Sky",
    con las velas y estelas de capa como
    ambientación alrededor del marco.

    Los clips se reproducen en secuencia con
    una disolución (crossfade) entre cada uno,
    en vez de un corte seco.
*/

const CLIPS = [
    "video-04.mp4","video-08.mp4","video-09.mp4","video-01.mp4","video-02.mp4",
    "video-10.mp4","video-05.mp4","video-06.mp4","video-07.mp4","video-03.mp4"
];

const TRANSITION_DURATION = 0.9;

const exitId = "giftExit";
const controlsId = "videoControls";

let currentClip = null;
let nextClip = null;
let clipIndex = 0;
let transitioning = false;
let transitionProgress = 0;

let paused = false;
let isMuted = false;

let time = 0;
let capes = [];
let candles = [];


export function init(){

    time = 0;
    clipIndex = 0;
    transitioning = false;
    transitionProgress = 0;
    paused = false;

    capes = [
        { t:0, speed:0.05, baseY:0.30, ampY:0.14, color:"255,199,140", trail:[] },
        { t:0.5, speed:0.035, baseY:0.58, ampY:0.10, color:"255,178,204", trail:[] }
    ];

    candles = [
        { x:0.14, y:0.82, scale:0.85, offset:0 },
        { x:0.86, y:0.8, scale:0.95, offset:3.3 }
    ];

    currentClip = createClip(CLIPS[0]);
    currentClip.play().catch(()=>{});

    mountControls();

    window.removeEventListener("keydown", handleKeydown);
    window.addEventListener("keydown", handleKeydown);

}


function createClip(name){

    const video = document.createElement("video");
    video.src = `assets/video/${name}`;
    video.playsInline = true;
    video.loop = false;
    video.volume = 0.85;
    video.muted = isMuted;

    video.style.position = "fixed";
    video.style.width = "1px";
    video.style.height = "1px";
    video.style.opacity = "0";
    video.style.pointerEvents = "none";

    document.body.appendChild(video);

    return video;

}


function destroyClip(video){

    if(!video){

        return;

    }

    video.pause();
    video.src = "";
    video.remove();

}


function mountControls(){

    document.getElementById(exitId)?.remove();
    document.getElementById(controlsId)?.remove();

    const exit = document.createElement("button");
    exit.id = exitId;
    exit.type = "button";
    exit.setAttribute("aria-label", "Volver a la constelación");
    exit.innerHTML = `
        <svg class="gift-exit__icon" viewBox="0 0 48 48" fill="none" aria-hidden="true">
            <path d="M12 31 22 20l13 7" />
            <path d="M16 14h15" />
            <circle cx="12" cy="31" r="2.5" />
            <circle cx="22" cy="20" r="2.5" />
            <circle cx="35" cy="27" r="2.5" />
            <path d="m14 14 4-4 4 4" />
        </svg>
    `;
    exit.addEventListener("click", returnToHub);

    const controls = document.createElement("div");
    controls.id = controlsId;
    controls.className = "video-controls";

    const prev = document.createElement("button");
    prev.id = "videoPrev";
    prev.className = "player-play";
    prev.type = "button";
    prev.setAttribute("aria-label", "Video anterior");
    prev.innerHTML = `
        <svg class="player-play__icon" viewBox="0 0 24 24" aria-hidden="true">
            <rect x="4" y="4" width="3" height="16" rx="1" />
            <path d="M19 4 8 12l11 8V4z" />
        </svg>
    `;
    prev.addEventListener("click", () => goToClip(-1));

    const play = document.createElement("button");
    play.id = "videoPlay";
    play.className = "player-play";
    play.type = "button";
    play.setAttribute("aria-label", "Reproducir o pausar");
    play.addEventListener("click", togglePlay);

    const next = document.createElement("button");
    next.id = "videoNext";
    next.className = "player-play";
    next.type = "button";
    next.setAttribute("aria-label", "Video siguiente");
    next.innerHTML = `
        <svg class="player-play__icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 4l11 8-11 8V4z" />
            <rect x="17" y="4" width="3" height="16" rx="1" />
        </svg>
    `;
    next.addEventListener("click", () => goToClip(1));

    const mute = document.createElement("button");
    mute.id = "videoMute";
    mute.className = "player-volume__btn";
    mute.type = "button";
    mute.setAttribute("aria-label", "Silenciar");
    mute.addEventListener("click", toggleMute);

    controls.append(prev, play, next, mute);
    document.body.append(exit, controls);

    updatePlayIcon();
    updateMuteIcon();

}


function togglePlay(){

    if(!currentClip){

        return;

    }

    paused = !paused;

    [currentClip, nextClip].forEach(clip=>{

        if(!clip){

            return;

        }

        if(paused){
            clip.pause();
        }
        else{
            clip.play().catch(()=>{});
        }

    });

    updatePlayIcon();

}


function toggleMute(){

    isMuted = !isMuted;

    [currentClip, nextClip].forEach(clip=>{

        if(clip){

            clip.muted = isMuted;

        }

    });

    updateMuteIcon();

}


function updatePlayIcon(){

    const button = document.getElementById("videoPlay");

    if(!button){

        return;

    }

    button.classList.toggle("is-playing", !paused);

    button.innerHTML = !paused
        ? `<svg class="player-play__icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="5" height="16" rx="1"/><rect x="14" y="4" width="5" height="16" rx="1"/></svg>`
        : `<svg class="player-play__icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4l15 8-15 8V4z"/></svg>`;

}


function updateMuteIcon(){

    const button = document.getElementById("videoMute");

    if(!button){

        return;

    }

    button.innerHTML = isMuted
        ? `<svg class="player-volume__icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 5V4L8 9H4z"/><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg>`
        : `<svg class="player-volume__icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 5V4L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/><path d="M19 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none" opacity=".6"/></svg>`;

}


export function update(){

    time += 0.016;

    capes.forEach(updateCape);
    updatePlayback();

}


function updatePlayback(){

    if(!currentClip || paused){

        return;

    }

    if(!transitioning){

        const remaining = currentClip.duration - currentClip.currentTime;

        if(isFinite(remaining) && remaining <= TRANSITION_DURATION){

            beginTransition((clipIndex+1) % CLIPS.length);

        }

        return;

    }

    transitionProgress = Math.min(1, transitionProgress + 0.016/TRANSITION_DURATION);

    if(transitionProgress >= 1){

        finishTransition();

    }

}


function beginTransition(targetIndex){

    if(transitioning){

        return;

    }

    transitioning = true;
    transitionProgress = 0;

    clipIndex = targetIndex;

    nextClip = createClip(CLIPS[clipIndex]);
    nextClip.play().catch(()=>{});

}


/*
    Botones de anterior/siguiente. Si el
    video está en reproducción se cruza
    igual que el avance automático; si
    está en pausa no tiene sentido animar
    un cruce, así que se corta directo al
    nuevo cuadro (y se mantiene pausado).
*/

function goToClip(offset){

    if(!currentClip || transitioning){

        return;

    }

    const targetIndex = (clipIndex+offset+CLIPS.length) % CLIPS.length;

    if(paused){

        destroyClip(currentClip);

        clipIndex = targetIndex;
        currentClip = createClip(CLIPS[clipIndex]);

        return;

    }

    beginTransition(targetIndex);

}


function finishTransition(){

    destroyClip(currentClip);

    currentClip = nextClip;
    nextClip = null;

    transitioning = false;
    transitionProgress = 0;

}


function updateCape(cape){

    if(State.motionReduced){

        return;

    }

    const prevX = (cape.t % 1 + 1) % 1;

    cape.t += cape.speed*0.016;

    const x = (cape.t % 1 + 1) % 1;
    const y = cape.baseY + Math.sin(cape.t*Math.PI*2)*cape.ampY;

    if(x < prevX){

        cape.trail = [];

    }

    cape.trail.push({ x, y });

    if(cape.trail.length > 24){

        cape.trail.shift();

    }

}


function frameLayout(){

    const width = Math.min(760, State.w*0.86);
    const height = Math.min(440, State.h*0.6);

    return {
        x: (State.w-width)/2,
        y: (State.h-height)/2 - 18,
        width,
        height
    };

}


function videoRect(video, frame){

    if(!video || !video.videoWidth){

        return null;

    }

    const videoRatio = video.videoWidth/video.videoHeight;
    const frameRatio = frame.width/frame.height;

    let w = frame.width;
    let h = frame.height;

    if(videoRatio > frameRatio){

        h = frame.width/videoRatio;

    }
    else{

        w = frame.height*videoRatio;

    }

    return {
        x: frame.x + (frame.width-w)/2,
        y: frame.y + (frame.height-h)/2,
        width: w,
        height: h
    };

}


export function draw(ctx){

    ctx.save();

    ctx.fillStyle = "#020207";
    ctx.fillRect(0, 0, State.w, State.h);

    drawAmbientStars(ctx, State.w, State.h);
    drawSkyWash(ctx);

    capes.forEach(cape=>drawCape(ctx, cape));

    drawFrame(ctx);

    candles.forEach(candle=>drawCandle(ctx, candle));

    ctx.restore();

}


function drawSkyWash(ctx){

    const gradient = ctx.createLinearGradient(0, 0, 0, State.h);

    gradient.addColorStop(0, "rgba(255,196,140,.06)");
    gradient.addColorStop(0.45, "rgba(120,110,255,.05)");
    gradient.addColorStop(1, "rgba(20,10,40,.1)");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, State.w, State.h);

}


function drawFrame(ctx){

    const frame = frameLayout();

    drawGlow(
        ctx,
        frame.x+frame.width/2,
        frame.y+frame.height/2,
        Math.max(frame.width, frame.height)*0.7,
        0.32
    );

    ctx.save();

    roundedRectPath(ctx, frame.x, frame.y, frame.width, frame.height, 20);
    ctx.fillStyle = "rgba(9,12,34,.92)";
    ctx.fill();

    ctx.save();
    roundedRectPath(ctx, frame.x, frame.y, frame.width, frame.height, 20);
    ctx.clip();

    const currentRect = videoRect(currentClip, frame);
    const nextRect = videoRect(nextClip, frame);

    if(currentRect){

        ctx.globalAlpha = transitioning ? 1-transitionProgress : 1;
        ctx.drawImage(currentClip, currentRect.x, currentRect.y, currentRect.width, currentRect.height);

    }

    if(transitioning && nextRect){

        ctx.globalAlpha = transitionProgress;
        ctx.drawImage(nextClip, nextRect.x, nextRect.y, nextRect.width, nextRect.height);

    }

    ctx.globalAlpha = 1;

    ctx.restore();

    roundedRectPath(ctx, frame.x, frame.y, frame.width, frame.height, 20);
    ctx.strokeStyle = "rgba(207,218,255,.28)";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.restore();

}


function drawCape(ctx, cape){

    const len = cape.trail.length;

    if(!len){

        return;

    }

    cape.trail.forEach((point, index)=>{

        const t = index/len;
        const alpha = t*0.5;
        const size = 1.5 + t*3.5;

        ctx.beginPath();
        ctx.arc(point.x*State.w, point.y*State.h, size, 0, Math.PI*2);
        ctx.fillStyle = `rgba(${cape.color},${alpha})`;
        ctx.fill();

    });

    const head = cape.trail[len-1];

    drawGlow(ctx, head.x*State.w, head.y*State.h, 30, 0.55);

}


function drawCandle(ctx, candle){

    const flicker =
        State.motionReduced
            ? 0
            : Math.sin(time*6+candle.offset)*0.15 +
                Math.sin(time*13+candle.offset)*0.08;

    const x = candle.x*State.w;
    const y = candle.y*State.h;
    const scale = candle.scale*(1+flicker*0.1);

    drawGlow(ctx, x, y, 46*scale, 0.5+flicker*0.3);

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.quadraticCurveTo(8, -2, 0, 10);
    ctx.quadraticCurveTo(-8, -2, 0, -14);
    ctx.closePath();

    const flame = ctx.createLinearGradient(0, -14, 0, 10);
    flame.addColorStop(0, "rgba(255,244,214,.95)");
    flame.addColorStop(0.5, "rgba(255,190,110,.9)");
    flame.addColorStop(1, "rgba(255,140,90,.85)");

    ctx.fillStyle = flame;
    ctx.fill();

    ctx.restore();

}


function handleKeydown(event){

    if(event.key === " "){

        event.preventDefault();
        togglePlay();

    }

    if(event.key === "Escape"){

        event.preventDefault();
        returnToHub();

    }

}


function returnToHub(){

    const origin = State.activeStar ? { x: State.activeStar.x, y: State.activeStar.y } : null;

    registerStar(State.activeStar);
    State.activeStar?.deselect();
    destroy();
    State.activeStar = null;
    changeScene(() => { State.scene = "hub"; }, origin);

}


export function destroy(){

    destroyClip(currentClip);
    destroyClip(nextClip);

    currentClip = null;
    nextClip = null;
    transitioning = false;

    document.getElementById(exitId)?.remove();
    document.getElementById(controlsId)?.remove();
    window.removeEventListener("keydown", handleKeydown);

}
