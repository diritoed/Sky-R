import { State } from "../state.js";

import {
    updateHover,
    clickStar
} from "../stars/index.js";

import { skipIntro } from "../scenes/intro.js";
import { unlockAudio } from "./audio.js";


let canvas = null;


export function initInput(targetCanvas){

    canvas = targetCanvas;
    canvas.addEventListener("pointermove", pointerMove);
    canvas.addEventListener("pointerleave", pointerLeave);
    canvas.addEventListener("pointerdown", pointerDown);

}


function pointerMove(event){

    const rect = canvas.getBoundingClientRect();

    State.mouse.x = event.clientX - rect.left;
    State.mouse.y = event.clientY - rect.top;

    if(State.scene !== "hub"){

        return;

    }

    updateHover();
    canvas.style.cursor = State.hoverStar ? "pointer" : "default";

}


function pointerLeave(){

    State.hoverStar = null;
    canvas.style.cursor = "default";

}


function pointerDown(){

    unlockAudio();

    if(State.scene === "intro"){

        skipIntro();
        return;

    }

    if(State.scene === "hub"){

        clickStar();

    }

}
