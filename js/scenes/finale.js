import { State } from "../state.js";
import { getStars } from "../stars/index.js";
import { drawGlow } from "../systems/draw.js";
import { stopAmbient, playWhoosh, playChime, playChord } from "../systems/audio.js";

/*
    Cierre definitivo -no vuelve al hub-.

    Las 5 estrellas se conectan en un
    pentágono, ese pentágono gira
    mientras se encoge hasta ser un
    solo punto, ese punto nace como
    una única gran estrella, y su luz
    asciende hasta llenar la pantalla
    antes de asentarse: una nueva
    estrella permanente con destellos
    cayendo lentamente -no un simple
    fundido a negro-. Todo visual, sin texto.

    Se entra manualmente (botón en el hub),
    nunca automático.
*/

const TIMING = {
    pentagon: 1.6,
    shrink: 1.8,
    nova: 1.4,
    ascend: 2.4,
    settle: 2.0
};

const PHASE_END = {};

(function buildPhaseEnds(){

    let acc = 0;

    for(const key in TIMING){

        acc += TIMING[key];
        PHASE_END[key] = acc;

    }

})();


let started = false;
let localTime = 0;
let phase = "pentagon";
let previousPhase = null;

let points = [];
let centroid = { x:0, y:0 };

let embers = [];
let lastEmberTime = 0;


export function updateFinale(){

    if(!started){

        started = true;
        localTime = 0;
        phase = "pentagon";
        previousPhase = null;

        const starPoints = getStars().map(star => ({ x: star.x, y: star.y }));

        centroid = {
            x: starPoints.reduce((sum,p) => sum+p.x, 0)/starPoints.length,
            y: starPoints.reduce((sum,p) => sum+p.y, 0)/starPoints.length
        };

        /*
            Las estrellas están repartidas a mano
            por su posición en el hub, así que unirlas
            tal cual da un pentágono irregular. Aquí se
            reparten en un círculo real -mismo centro,
            radio promedio- para que el polígono sea
            regular de verdad.
        */

        const avgRadius =
            starPoints.reduce(
                (sum,p) => sum+Math.hypot(p.x-centroid.x, p.y-centroid.y),
                0
            ) / starPoints.length;

        points = starPoints.map((_, i) => {

            const angle = -Math.PI/2 + i*(Math.PI*2/starPoints.length);

            const baseX = centroid.x + Math.cos(angle)*avgRadius;
            const baseY = centroid.y + Math.sin(angle)*avgRadius;

            return { baseX, baseY, x: baseX, y: baseY };

        });

        embers = [];
        lastEmberTime = 0;

    }

    localTime += 0.016;

    if(localTime < PHASE_END.pentagon){

        phase = "pentagon";

    }
    else if(localTime < PHASE_END.shrink){

        phase = "shrink";
        updateShrink((localTime-PHASE_END.pentagon)/TIMING.shrink);

    }
    else if(localTime < PHASE_END.nova){

        phase = "nova";

    }
    else if(localTime < PHASE_END.ascend){

        phase = "ascend";

    }
    else if(localTime < PHASE_END.settle){

        phase = "settle";

    }
    else{

        phase = "rest";

    }

    if(phase !== previousPhase){

        onPhaseEnter(phase);
        previousPhase = phase;

    }

    updateEmbers();

}


function onPhaseEnter(newPhase){

    if(newPhase === "shrink"){

        playWhoosh(1.6, 0.12);

    }
    else if(newPhase === "nova"){

        playChime(523.25, 1.3, 0.16);

    }
    else if(newPhase === "ascend"){

        playChord([523.25, 659.25, 783.99], 2.0, 0.1);
        stopAmbient(TIMING.ascend + TIMING.settle*0.6);

    }

}


function updateShrink(progress){

    const clamped = Math.min(1, Math.max(0, progress));

    const eased =
        State.motionReduced
            ? 1
            : 1-Math.pow(1-clamped,3);

    const rotation =
        State.motionReduced
            ? 0
            : clamped * Math.PI * 1.5;

    const cos = Math.cos(rotation);
    const sin = Math.sin(rotation);
    const scale = 1-eased;

    points.forEach(p=>{

        const offX = p.baseX-centroid.x;
        const offY = p.baseY-centroid.y;

        const rotX = offX*cos - offY*sin;
        const rotY = offX*sin + offY*cos;

        p.x = centroid.x + rotX*scale;
        p.y = centroid.y + rotY*scale;

    });

}


/*
    Destellos que caen despacio desde la
    nueva estrella una vez que se asienta
    -para que el cierre siga teniendo vida
    en vez de quedarse en pantalla estática-.
*/

function updateEmbers(){

    if(phase !== "settle" && phase !== "rest"){

        return;

    }

    if(!State.motionReduced && localTime-lastEmberTime > 0.35){

        lastEmberTime = localTime;

        embers.push({
            x: centroid.x + (Math.random()-0.5)*24,
            y: centroid.y + (Math.random()-0.5)*24,
            vx: (Math.random()-0.5)*0.4,
            vy: 0.15+Math.random()*0.35,
            size: 1+Math.random()*2,
            life: 1
        });

    }

    embers.forEach(ember=>{

        ember.x += ember.vx;
        ember.y += ember.vy;
        ember.life -= 0.006;

    });

    embers = embers.filter(ember => ember.life > 0);

}


export function drawFinale(ctx){

    ctx.save();

    if(phase === "pentagon"){

        drawPentagon(ctx, Math.min(1, localTime/TIMING.pentagon));

    }
    else if(phase === "shrink"){

        drawPentagon(ctx, 1);

    }
    else{

        drawNova(ctx);

        if(phase === "ascend"){

            drawAscendBloom(ctx);

        }
        else if(phase === "settle"){

            drawSettleFade(ctx);

        }

        if(phase === "settle" || phase === "rest"){

            drawEmbers(ctx);

        }

    }

    ctx.restore();

}


function drawPentagon(ctx, reveal){

    for(let i=0;i<points.length;i++){

        const a = points[i];
        const b = points[(i+1) % points.length];

        drawEdge(ctx, a, b, reveal);

    }

    points.forEach(p=>{

        ctx.save();
        ctx.globalAlpha = reveal;

        drawGlow(ctx, p.x, p.y, 30, 0.7);

        ctx.beginPath();
        ctx.arc(p.x, p.y, 3, 0, Math.PI*2);
        ctx.fillStyle = "#fff";
        ctx.fill();

        ctx.restore();

    });

}


function drawEdge(ctx, a, b, reveal){

    ctx.save();
    ctx.globalAlpha = reveal;

    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(
        a.x + (b.x-a.x)*reveal,
        a.y + (b.y-a.y)*reveal
    );

    ctx.strokeStyle = "rgba(220,230,255,.9)";
    ctx.lineWidth = 2;
    ctx.shadowColor = "rgba(180,196,255,.8)";
    ctx.shadowBlur = 10;
    ctx.stroke();

    ctx.restore();

}


function drawNova(ctx){

    let size = 52;
    let alpha = 1;

    if(phase === "nova"){

        const t = Math.min(1, (localTime-PHASE_END.shrink)/TIMING.nova);
        size = 6 + t*46;

    }
    else if(phase === "settle"){

        // se asienta en una estrella permanente, no en la nada
        const t = Math.min(1, (localTime-PHASE_END.ascend)/TIMING.settle);
        size = 52 + (18-52)*t;
        alpha = 1 + (0.55-1)*t;

    }
    else if(phase === "rest"){

        size = 18;
        alpha = 0.55;

    }

    const pulse =
        State.motionReduced
            ? 0
            : Math.sin(localTime*3)*0.15;

    ctx.save();
    ctx.globalAlpha = alpha;

    drawGlow(ctx, centroid.x, centroid.y, size*3, 0.8+pulse*0.2);

    ctx.beginPath();
    ctx.arc(centroid.x, centroid.y, size*(1+pulse*0.1), 0, Math.PI*2);
    ctx.fillStyle = "#fff";
    ctx.fill();

    ctx.restore();

}


function drawEmbers(ctx){

    ctx.save();
    ctx.fillStyle = "rgb(255,225,180)";

    embers.forEach(ember=>{

        ctx.globalAlpha = Math.max(0, ember.life)*0.8;
        ctx.beginPath();
        ctx.arc(ember.x, ember.y, ember.size, 0, Math.PI*2);
        ctx.fill();

    });

    ctx.restore();

}


function drawAscendBloom(ctx){

    const t = Math.max(0, (localTime-PHASE_END.nova)/TIMING.ascend);
    const eased = t*t;

    const radius = 30 + eased*Math.max(State.w, State.h)*1.3;
    const alpha = Math.min(1, eased*1.4);

    fillBloom(ctx, radius, alpha);

}


function drawSettleFade(ctx){

    const t = Math.min(1, (localTime-PHASE_END.ascend)/TIMING.settle);
    const alpha = Math.max(0, 1-t);

    fillBloom(ctx, Math.max(State.w, State.h)*1.3, alpha);

}


function fillBloom(ctx, radius, alpha){

    const gradient = ctx.createRadialGradient(
        centroid.x, centroid.y, 0,
        centroid.x, centroid.y, radius
    );

    gradient.addColorStop(0, `rgba(255,250,235,${alpha})`);
    gradient.addColorStop(0.55, `rgba(255,225,180,${alpha*0.75})`);
    gradient.addColorStop(1, "rgba(255,225,180,0)");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, State.w, State.h);

}
