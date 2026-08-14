import { State } from "../state.js";
import { changeScene } from "../systems/transitions.js";
import { registerStar } from "../systems/constellation.js";
import { drawAmbientStars, roundedRectPath, drawGlow, drawSpark } from "../systems/draw.js";
import { createPlayerControls } from "../systems/playerControls.js";

const SRC = "assets/illustration/illustration.mp4";

let video = null;
let controls = null;
let ready = false;

let sparks = [];
let lastSparkTime = 0;
let loadTime = 0;

// color ambiental tomado del video (estilo Ambilight)
let ambientColor = "160,180,255";
let colorSampleTime = 0;

const sampleCanvas = document.createElement("canvas");
sampleCanvas.width = 16;
sampleCanvas.height = 9;
const sampleCtx = sampleCanvas.getContext("2d", { willReadFrequently:true });

let grainTile = null;


export function init(){

    ready = false;
    sparks = [];
    lastSparkTime = 0;
    loadTime = 0;
    colorSampleTime = 0;
    ambientColor = "160,180,255";

    setupVideo();
    buildGrainTile();

    controls = createPlayerControls(video, { onExit: returnToHub });
    controls.mount();

    window.removeEventListener("keydown", handleKeydown);
    window.addEventListener("keydown", handleKeydown);

}


function buildGrainTile(){

    grainTile = document.createElement("canvas");
    grainTile.width = 96;
    grainTile.height = 96;

    const tctx = grainTile.getContext("2d");
    const imgData = tctx.createImageData(96, 96);

    for(let i=0;i<imgData.data.length;i+=4){

        const v = Math.random()*255;

        imgData.data[i] = v;
        imgData.data[i+1] = v;
        imgData.data[i+2] = v;
        imgData.data[i+3] = 255;

    }

    tctx.putImageData(imgData, 0, 0);

}


function setupVideo(){

    video = document.createElement("video");
    video.src = SRC;
    video.playsInline = true;
    video.loop = false;
    video.volume = 0.85;

    // se dibuja en el canvas; no necesita ser visible como elemento
    video.style.position = "fixed";
    video.style.width = "1px";
    video.style.height = "1px";
    video.style.opacity = "0";
    video.style.pointerEvents = "none";

    video.addEventListener("loadedmetadata", ()=>{ ready = true; });

    document.body.appendChild(video);

    video.play().catch(()=>{});

}


export function update(){

    loadTime += 0.016;

    updateAmbientColor();
    updateSparks();
    controls?.update();

}


function updateAmbientColor(){

    if(!ready || !video.videoWidth){

        return;

    }

    colorSampleTime += 0.016;

    if(colorSampleTime < 0.15){

        return;

    }

    colorSampleTime = 0;

    try{

        sampleCtx.drawImage(video, 0, 0, sampleCanvas.width, sampleCanvas.height);

        const data = sampleCtx.getImageData(0, 0, sampleCanvas.width, sampleCanvas.height).data;

        let r=0, g=0, b=0, count=0;

        for(let i=0;i<data.length;i+=4){

            r += data[i];
            g += data[i+1];
            b += data[i+2];
            count++;

        }

        ambientColor = `${Math.round(r/count)},${Math.round(g/count)},${Math.round(b/count)}`;

    }
    catch(error){

        // el video puede no tener aún un frame legible

    }

}


function frameLayout(){

    const width = Math.min(760, State.w*0.88);
    const height = Math.min(480, State.h*0.64);
    const x = (State.w-width)/2;
    const y = (State.h-height)/2 - 24;

    return { x, y, width, height };

}


function videoRect(frame){

    if(!ready || !video.videoWidth){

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


function updateSparks(){

    const now = performance.now();

    if(now-lastSparkTime > 700 && !State.motionReduced){

        lastSparkTime = now;
        spawnSpark();

    }

    sparks.forEach(spark=>{

        spark.x += spark.vx;
        spark.y += spark.vy;
        spark.life -= 0.008;

    });

    sparks = sparks.filter(spark=>spark.life > 0);

}


function spawnSpark(){

    const frame = frameLayout();
    const side = Math.floor(Math.random()*4);

    let x, y, vx, vy;

    if(side === 0){

        x = frame.x + Math.random()*frame.width;
        y = frame.y;
        vx = (Math.random()-0.5)*0.3;
        vy = -0.25 - Math.random()*0.3;

    }
    else if(side === 1){

        x = frame.x + frame.width;
        y = frame.y + Math.random()*frame.height;
        vx = 0.25 + Math.random()*0.3;
        vy = (Math.random()-0.5)*0.3;

    }
    else if(side === 2){

        x = frame.x + Math.random()*frame.width;
        y = frame.y + frame.height;
        vx = (Math.random()-0.5)*0.3;
        vy = 0.25 + Math.random()*0.3;

    }
    else{

        x = frame.x;
        y = frame.y + Math.random()*frame.height;
        vx = -0.25 - Math.random()*0.3;
        vy = (Math.random()-0.5)*0.3;

    }

    sparks.push({ x, y, vx, vy, size: 2+Math.random()*2.5, life: 1 });

}


export function draw(ctx){

    ctx.save();

    ctx.fillStyle = "#020207";
    ctx.fillRect(0, 0, State.w, State.h);
    drawAmbientStars(ctx, State.w, State.h);

    const frame = frameLayout();

    drawFrameGlow(ctx, frame);
    drawFrame(ctx, frame);
    drawSparks(ctx);
    drawVignette(ctx);
    drawGrain(ctx);

    ctx.restore();

}


function drawFrameGlow(ctx, frame){

    const cx = frame.x + frame.width/2;
    const cy = frame.y + frame.height/2;
    const radius = Math.max(frame.width, frame.height)*0.78;

    const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);

    gradient.addColorStop(0, `rgba(${ambientColor},.4)`);
    gradient.addColorStop(1, `rgba(${ambientColor},0)`);

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, State.w, State.h);

}


function drawVignette(ctx){

    const gradient = ctx.createRadialGradient(
        State.w/2, State.h/2, Math.min(State.w, State.h)*0.32,
        State.w/2, State.h/2, Math.max(State.w, State.h)*0.72
    );

    gradient.addColorStop(0, "rgba(0,0,0,0)");
    gradient.addColorStop(1, "rgba(0,0,0,.5)");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, State.w, State.h);

}


function drawGrain(ctx){

    if(!grainTile){

        return;

    }

    const pattern = ctx.createPattern(grainTile, "repeat");

    const jitterX = State.motionReduced ? 0 : (Math.random()-0.5)*8;
    const jitterY = State.motionReduced ? 0 : (Math.random()-0.5)*8;

    ctx.save();
    ctx.globalAlpha = 0.045;
    ctx.translate(jitterX, jitterY);
    ctx.fillStyle = pattern;
    ctx.fillRect(-8, -8, State.w+16, State.h+16);
    ctx.restore();

}


function drawFrame(ctx, frame){

    ctx.save();

    roundedRectPath(ctx, frame.x, frame.y, frame.width, frame.height, 20);
    ctx.fillStyle = "rgba(9,12,34,.9)";
    ctx.fill();

    const rect = videoRect(frame);

    if(rect){

        ctx.save();
        roundedRectPath(ctx, frame.x, frame.y, frame.width, frame.height, 20);
        ctx.clip();
        ctx.drawImage(video, rect.x, rect.y, rect.width, rect.height);
        ctx.restore();

    }
    else{

        drawLoadingPulse(ctx, frame);

    }

    roundedRectPath(ctx, frame.x, frame.y, frame.width, frame.height, 20);
    ctx.strokeStyle = "rgba(207,218,255,.28)";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.restore();

}


function drawLoadingPulse(ctx, frame){

    const pulse =
        State.motionReduced
            ? 0.5
            : 0.5 + Math.sin(loadTime*3)*0.5;

    drawGlow(
        ctx,
        frame.x + frame.width/2,
        frame.y + frame.height/2,
        Math.min(frame.width, frame.height)*0.22,
        0.2 + pulse*0.3
    );

}


function drawSparks(ctx){

    sparks.forEach(spark=>{

        drawSpark(
            ctx,
            spark.x,
            spark.y,
            spark.size,
            Math.max(0, spark.life)*0.7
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

    if(video){

        video.pause();
        video.src = "";
        video.remove();
        video = null;

    }

    ready = false;
    sparks = [];

    controls?.unmount();
    controls = null;

    window.removeEventListener("keydown", handleKeydown);

}
