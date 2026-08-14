import { State } from "../state.js";

import {

    initStars,
    updateStars,
    drawStars,
    updateHover,
    clickStar

} from "../stars/index.js";


import {

    updateConstellation,
    drawConstellation,
    getCelebrationProgress

} from "../systems/constellation.js";

import {

    changeScene

} from "../systems/transitions.js";

import {

    startAmbient

} from "../systems/audio.js";



let initialized = false;

let hintAlpha = 0;
let hintTimer = 0;
let hintDismissed = false;

let finaleStarted = false;



export function enterHub(){


    if(initialized){

        return;

    }


    initStars();


    initialized=true;


}



export function updateHub(){


    if(!initialized){

        enterHub();

    }


    startAmbient();



    updateStars();



    updateHover();



    updateConstellation();


    updateHint();


    updateFinaleTrigger();


}



function updateFinaleTrigger(){


    if(finaleStarted){

        return;

    }


    if(
        !State.constellationComplete ||
        getCelebrationProgress() < 1
    ){

        return;

    }


    if(!document.getElementById("finaleBtn")){

        showFinaleButton();

    }


}



function showFinaleButton(){


    document.getElementById("finaleBtn")?.remove();


    const btn = document.createElement("button");

    btn.id = "finaleBtn";
    btn.type = "button";
    btn.setAttribute("aria-label", "Comenzar el final");
    btn.textContent = "✦";

    btn.addEventListener("click", beginFinale);

    document.body.appendChild(btn);


    requestAnimationFrame(()=>{

        btn.classList.add("show");

    });


}



function beginFinale(){


    if(finaleStarted){

        return;

    }


    finaleStarted = true;

    document.getElementById("finaleBtn")?.remove();

    changeScene(() => { State.scene = "finale"; });


}



/*
    Si se elige revisitar una estrella en
    vez de cerrar, el botón desaparece -solo
    tiene sentido mientras seguimos en el hub-.
*/

export function hideFinaleButton(){


    document.getElementById("finaleBtn")?.remove();


}



function updateHint(){


    if(hintDismissed){

        hintAlpha += (0-hintAlpha)*0.05;

        return;

    }


    hintTimer += 0.016;


    if(State.completedStars > 0){

        hintDismissed = true;

    }


    let target = 0;


    if(hintTimer > 0.8 && hintTimer < 6){

        target = 0.4;

    }


    if(hintTimer >= 6){

        hintDismissed = true;

    }


    hintAlpha += (target-hintAlpha)*0.04;


}



export function drawHub(ctx){



    drawConstellation(ctx);



    drawStars(ctx);


    drawCompletionReveal(ctx);


    drawHint(ctx);


}



function drawHint(ctx){


    if(hintAlpha <= 0.01){

        return;

    }


    ctx.save();

    ctx.globalAlpha = hintAlpha;
    ctx.textAlign = "center";
    ctx.fillStyle = "#fff";
    ctx.font = `${Math.max(14, Math.min(17, State.w*.016))}px Georgia, serif`;
    ctx.fillText("toca una estrella", State.w/2, State.h*0.88);

    ctx.restore();


}



function drawCompletionReveal(ctx){


    const progress = getCelebrationProgress();


    if(progress <= 0.5){

        return;

    }


    const alpha =
        ((progress-0.5)/0.5) * 0.35;


    ctx.save();

    ctx.globalAlpha = alpha;
    ctx.textAlign = "right";
    ctx.fillStyle = "#fff";
    ctx.font = "14px serif";
    ctx.fillText("15°03′26″", State.w-20, State.h-20);

    ctx.restore();


}