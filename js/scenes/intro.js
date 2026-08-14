import { State } from "../state.js";
import {
    createParticlesFromText,
    updateCoalesce,
    updateParticles,
    drawParticles,
    clearParticles
} from "../systems/particles.js";
import { changeScene } from "../systems/transitions.js";
import { STARS_DATA } from "../config/starsData.js";
import { startAmbient } from "../systems/audio.js";

const line1 = "Muchas estrellas terminan desapareciendo…";
const line2 = "mientras que otras se convierten en constelaciones.";

// Fecha oculta
const secretDate = "15°03′26″";

/*
    El polvo de nebulosa se reúne para
    formar el texto, se mantiene un
    instante -legible-, vuelve a
    dispersarse y finalmente converge
    en el vórtice que da nacimiento
    a la estrella.
*/

const TIMING = {
    coalesce: 2.8,
    hold: 5.0,
    explode: 1.8,
    float: 1,
    spiral: 1.8
};

const PHASE_END = {};

(function buildPhaseEnds(){

    let acc = 0;

    for(const key in TIMING){

        acc += TIMING[key];
        PHASE_END[key] = acc;

    }

})();

const INTRO_DURATION = PHASE_END.spiral;
const REDUCED_DURATION = 8.0;

let localTime = 0;
let phase = "coalesce";
let started = false;
let holdReveal = 0;


const NEBULA = [
    { x:0.25, y:0.35, r:0.55, color:"140,120,255", speed:0.35, offset:0 },
    { x:0.72, y:0.28, r:0.5,  color:"255,120,190", speed:0.28, offset:2 },
    { x:0.5,  y:0.78, r:0.6,  color:"90,160,255",  speed:0.32, offset:4 },
    { x:0.85, y:0.72, r:0.4,  color:"200,140,255", speed:0.4,  offset:1 }
];


/*
    Estallido final: la estrella del
    botón vuelve a hacerse polvo y
    ese polvo viaja hacia el lugar
    donde nacerá cada una de las
    5 estrellas de la constelación.
*/

const LAUNCH_DURATION = 0.9;

let launching = false;
let launchTime = 0;
let burst = [];


export function updateIntro(){

    startAmbient();

    if(launching){

        launchTime += 0.016;
        updateBurst();

        if(launchTime >= LAUNCH_DURATION){

            launching = false;

            changeScene(
                () => { State.scene="hub"; State.showStars=true; },
                { x: State.w/2, y: State.h/2 }
            );

        }

        return;

    }

    if(!started){

        started = true;

        if(!State.motionReduced){

            createParticlesFromText(line1, line2);

        }

    }

    localTime += 0.016;

    if(State.motionReduced){

        updateIntroReduced();
        return;

    }

    if(localTime < PHASE_END.coalesce){

        phase = "coalesce";
        holdReveal = 0;
        updateCoalesce(localTime/TIMING.coalesce);

    }
    else if(localTime < PHASE_END.hold){

        phase = "hold";
        holdReveal = Math.min(1, holdReveal + 0.12);

    }
    else if(localTime < PHASE_END.explode){

        phase = "explode";
        updateParticles("explode");

    }
    else if(localTime < PHASE_END.float){

        phase = "float";
        updateParticles("float");

    }
    else if(localTime < PHASE_END.spiral){

        phase = "spiral";
        updateParticles("spiral");

    }
    else{

        finishIntro();

    }

}


function updateIntroReduced(){

    if(localTime < REDUCED_DURATION){

        phase = "text";

    }
    else{

        finishIntro();

    }

}


function finishIntro(){

    if(phase !== "button"){

        clearParticles();

        const btn = document.getElementById("starBtn");

        if(btn){

            btn.classList.add("show");

        }

    }

    phase = "button";

}


/*
    Se llama al hacer clic en el botón:
    dispara el estallido y, cuando termina,
    entra al hub (en vez de cortar directo).
*/

export function beginHubEntry(){

    if(launching){

        return;

    }

    if(State.motionReduced){

        changeScene(
            () => { State.scene="hub"; State.showStars=true; },
            { x: State.w/2, y: State.h/2 }
        );

        return;

    }

    launching = true;
    launchTime = 0;

    spawnBurst();

}


function spawnBurst(){

    const cx = State.w/2;
    const cy = State.h/2;

    burst = [];

    STARS_DATA.forEach(star=>{

        const targetX = star.x*State.w;
        const targetY = star.y*State.h;

        for(let i=0;i<12;i++){

            const jitterX = (Math.random()-0.5)*40;
            const jitterY = (Math.random()-0.5)*40;

            const dx = targetX+jitterX-cx;
            const dy = targetY+jitterY-cy;
            const dist = Math.hypot(dx,dy) || 1;
            const speed = (dist/(LAUNCH_DURATION/0.016)) * (0.85+Math.random()*0.3);

            burst.push({
                x:cx,
                y:cy,
                vx:(dx/dist)*speed,
                vy:(dy/dist)*speed,
                life:1
            });

        }

    });

}


function updateBurst(){

    burst.forEach(p=>{

        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.014;

    });

    burst = burst.filter(p=>p.life > 0);

}


function drawBurst(ctx){

    ctx.save();
    ctx.fillStyle = "white";

    burst.forEach(p=>{

        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillRect(p.x, p.y, 2, 2);

    });

    ctx.restore();

}


export function drawIntro(ctx){

    drawNebula(ctx);

    if(launching){

        drawBurst(ctx);
        return;

    }

    if(State.motionReduced){

        drawIntroReduced(ctx);
        return;

    }

    if(phase === "hold"){

        if(holdReveal < 1){

            drawParticles(ctx, 1-holdReveal);

        }

        drawSolidText(ctx, holdReveal);

    }
    else if(phase !== "button"){

        drawParticles(ctx);

    }

    if(phase === "coalesce" || phase === "hold"){

        drawSecretDate(ctx);

    }

}


function drawSolidText(ctx, alpha){

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "white";
    ctx.font = `${Math.max(22, Math.min(38, State.w * 0.045))}px Georgia, serif`;
    ctx.textAlign = "center";
    ctx.fillText(line1, State.w/2, State.h/2-30);
    ctx.fillText(line2, State.w/2, State.h/2+30);
    ctx.restore();

}


function drawIntroReduced(ctx){

    if(phase !== "text"){

        return;

    }

    const alpha =
        Math.max(0, Math.min(1, Math.min(localTime, REDUCED_DURATION-localTime)*1.4));

    drawSolidText(ctx, alpha);
    drawSecretDate(ctx);

}


function drawSecretDate(ctx){

    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = "white";
    ctx.font = "14px serif";
    ctx.textAlign = "right";
    ctx.fillText(secretDate, State.w-20, State.h-20);
    ctx.restore();

}


function drawNebula(ctx){

    ctx.save();

    NEBULA.forEach(blob=>{

        const t = State.motionReduced ? 0 : localTime;

        const cx = (blob.x + Math.sin(t*blob.speed+blob.offset)*0.04) * State.w;
        const cy = (blob.y + Math.cos(t*blob.speed+blob.offset)*0.03) * State.h;
        const radius = blob.r * Math.max(State.w, State.h);

        const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);

        gradient.addColorStop(0, `rgba(${blob.color},.12)`);
        gradient.addColorStop(1, `rgba(${blob.color},0)`);

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, State.w, State.h);

    });

    ctx.restore();

}


export function skipIntro(){

    if(launching){

        return;

    }

    localTime = State.motionReduced ? REDUCED_DURATION : INTRO_DURATION;

}
