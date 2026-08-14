import { State } from "../state.js";
import { changeScene } from "../systems/transitions.js";
import { registerStar } from "../systems/constellation.js";
import { drawGlow, drawSpark } from "../systems/draw.js";
import { createPlayerControls } from "../systems/playerControls.js";

const SRC = "assets/music/instru-piano.mp3";
const BAR_COUNT = 28;

let audio = null;
let audioCtx = null;
let analyser = null;
let freqData = null;
let controls = null;

let sparks = [];
let lastSparkTime = 0;

let introTime = 0;
let bass = 0;
let level = 0;
let hue = 230;
let bars = new Array(BAR_COUNT).fill(0.05);
let rotation = 0;


export function init(){

    introTime = 0;
    bass = 0;
    level = 0;
    bars = new Array(BAR_COUNT).fill(0.05);
    rotation = 0;
    sparks = [];
    lastSparkTime = 0;

    setupAudio();

    controls = createPlayerControls(audio, { onExit: returnToHub });
    controls.mount();

    window.removeEventListener("keydown", handleKeydown);
    window.addEventListener("keydown", handleKeydown);

}


function setupAudio(){

    audio = new Audio(SRC);
    audio.loop = false;
    audio.volume = 0.85;

    try{

        const Ctx = window.AudioContext || window.webkitAudioContext;
        audioCtx = new Ctx();

        const source = audioCtx.createMediaElementSource(audio);
        analyser = audioCtx.createAnalyser();
        analyser.fftSize = 128;
        analyser.smoothingTimeConstant = 0.82;

        source.connect(analyser);
        analyser.connect(audioCtx.destination);

        freqData = new Uint8Array(analyser.frequencyBinCount);

    }
    catch(error){

        // Visualización reactiva no disponible; el audio sigue sonando igual.
        analyser = null;

    }

    audio.play().catch(()=>{});

}


export function update(){

    introTime += 0.016;

    readAnalyser();
    updateRotation();
    updateSparks();
    controls?.update();

}


function readAnalyser(){

    if(!analyser){

        // Sin analizador, igual damos algo de vida ambiental.
        for(let i=0;i<BAR_COUNT;i++){

            const target =
                0.32 +
                Math.sin(introTime*1.4 + i*0.4)*0.18;

            bars[i] += (target-bars[i])*0.08;

        }

    }
    else{

        analyser.getByteFrequencyData(freqData);

        const perBar =
            Math.max(1, Math.floor(freqData.length/BAR_COUNT));

        for(let i=0;i<BAR_COUNT;i++){

            let sum = 0;

            for(let j=0;j<perBar;j++){

                sum += freqData[i*perBar+j] || 0;

            }

            const target = (sum/perBar)/255;

            // ataque rápido, caída lenta: se siente como un ecualizador real
            bars[i] += (target-bars[i]) * (target > bars[i] ? 0.5 : 0.12);

        }

    }

    const bassBars = Math.max(1, Math.floor(BAR_COUNT*0.25));

    let bassSum = 0;
    let total = 0;

    for(let i=0;i<BAR_COUNT;i++){

        total += bars[i];

        if(i < bassBars){

            bassSum += bars[i];

        }

    }

    bass += ((bassSum/bassBars)-bass)*0.25;
    level += ((total/BAR_COUNT)-level)*0.2;

    hue = 225 + Math.sin(introTime*0.12)*35 + level*25;

}


function updateRotation(){

    const playing = audio && !audio.paused && !audio.ended;

    if(playing && !State.motionReduced){

        rotation += 0.004 + level*0.01;

    }

}


function updateSparks(){

    const now = performance.now();
    const interval = 420 - level*260;

    if(
        now-lastSparkTime > interval &&
        audio && !audio.paused &&
        !State.motionReduced
    ){

        lastSparkTime = now;

        sparks.push({
            x: State.w*0.5 + (Math.random()-0.5)*State.w*0.5,
            y: discCenterY() + discRadius() + 110 + Math.random()*State.h*0.08,
            vy: 0.35 + Math.random()*0.35 + level*0.4,
            sway: Math.random()*Math.PI*2,
            swaySpeed: 0.02 + Math.random()*0.02,
            size: 3 + Math.random()*3 + bass*3,
            life: 1
        });

    }

    sparks.forEach(spark=>{

        spark.y -= spark.vy;
        spark.sway += spark.swaySpeed;
        spark.x += Math.sin(spark.sway)*0.6;
        spark.life -= 0.006;

    });

    sparks = sparks.filter(spark=>spark.life > 0);

}


export function draw(ctx){

    ctx.save();

    drawBackdrop(ctx);
    drawCentralGlow(ctx);
    drawVinyl(ctx);
    drawEqualizer(ctx);
    drawSparks(ctx);

    ctx.restore();

}


function discCenterY(){

    return State.h*0.4;

}


function discRadius(){

    return Math.max(70, Math.min(150, Math.min(State.w,State.h)*0.15));

}


function drawBackdrop(ctx){

    const glow = ctx.createRadialGradient(
        State.w/2, discCenterY(), 20,
        State.w/2, discCenterY(), Math.max(State.w,State.h)*0.65
    );

    glow.addColorStop(0, `hsla(${hue},70%,68%,${0.11+level*0.09})`);
    glow.addColorStop(1, "rgba(0,0,0,0)");

    ctx.fillStyle = glow;
    ctx.fillRect(0,0,State.w,State.h);

}


function drawCentralGlow(ctx){

    const x = State.w/2;
    const y = discCenterY();
    const radius = discRadius()*(0.9 + bass*0.5);
    const intensity = 0.35 + level*0.55;

    drawGlow(ctx, x, y, radius*1.7, intensity*0.5);

}


function drawVinyl(ctx){

    const x = State.w/2;
    const y = discCenterY();
    const radius = discRadius();

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);

    const discGradient = ctx.createRadialGradient(0,0,radius*0.15,0,0,radius);
    discGradient.addColorStop(0, "rgba(24,26,42,.96)");
    discGradient.addColorStop(0.86, "rgba(7,8,20,.98)");
    discGradient.addColorStop(1, "rgba(2,2,7,1)");

    ctx.beginPath();
    ctx.arc(0,0,radius,0,Math.PI*2);
    ctx.fillStyle = discGradient;
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.1)";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.strokeStyle = "rgba(255,255,255,.05)";

    for(let r=radius*0.34; r<radius*0.96; r+=radius*0.085){

        ctx.beginPath();
        ctx.arc(0,0,r,0,Math.PI*2);
        ctx.stroke();

    }

    const sheen = ctx.createLinearGradient(-radius,-radius,radius,radius);
    sheen.addColorStop(0, "rgba(255,255,255,.07)");
    sheen.addColorStop(0.5, "rgba(255,255,255,0)");
    sheen.addColorStop(1, "rgba(255,255,255,0)");

    ctx.beginPath();
    ctx.arc(0,0,radius,0,Math.PI*2);
    ctx.fillStyle = sheen;
    ctx.fill();

    const labelRadius = radius*0.32;
    const labelGradient = ctx.createRadialGradient(0,0,0,0,0,labelRadius);
    labelGradient.addColorStop(0, "rgba(157,175,255,.4)");
    labelGradient.addColorStop(1, "rgba(38,42,78,.92)");

    ctx.beginPath();
    ctx.arc(0,0,labelRadius,0,Math.PI*2);
    ctx.fillStyle = labelGradient;
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.2)";
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0,0,labelRadius*0.14,0,Math.PI*2);
    ctx.fillStyle = "#020207";
    ctx.fill();

    ctx.restore();

}


function drawEqualizer(ctx){

    const totalWidth = Math.min(320, State.w*0.5);
    const step = totalWidth/BAR_COUNT;
    const barWidth = Math.max(2, step*0.55);
    const baseline = discCenterY() + discRadius() + 50;
    const maxHeight = 44;
    const startX = State.w/2 - totalWidth/2 + step/2;

    ctx.save();
    ctx.strokeStyle = `hsla(${hue},80%,82%,.85)`;
    ctx.lineWidth = barWidth;
    ctx.lineCap = "round";

    for(let i=0;i<BAR_COUNT;i++){

        const h = 3 + bars[i]*maxHeight;
        const x = startX + i*step;

        ctx.beginPath();
        ctx.moveTo(x, baseline);
        ctx.lineTo(x, baseline-h);
        ctx.stroke();

    }

    ctx.restore();

}


function drawSparks(ctx){

    sparks.forEach(spark=>{

        drawSpark(
            ctx,
            spark.x,
            spark.y,
            spark.size,
            Math.max(0, spark.life)*0.85
        );

    });

}


function handleKeydown(event){

    if(event.key === " "){

        event.preventDefault();
        controls?.togglePlay();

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

    if(audio){

        audio.pause();
        audio.src = "";
        audio = null;

    }

    if(audioCtx){

        audioCtx.close().catch(()=>{});
        audioCtx = null;

    }

    analyser = null;
    freqData = null;
    sparks = [];

    controls?.unmount();
    controls = null;

    window.removeEventListener("keydown", handleKeydown);

}
