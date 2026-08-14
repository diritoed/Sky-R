import { State } from "../state.js";

let currentModule = null;
let loaded = false;

export async function enterStarScene(){

    loaded = false;
    currentModule = null;

    if(!State.activeStar){
        console.warn("No hay estrella activa.");
        return;
    }

    try{

        const moduleName = State.activeStar.module;

        currentModule = await import(`../stars/${moduleName}.js`);

        if(currentModule.init){
            currentModule.init();
        }

        loaded = true;

    }
    catch(error){

        console.error(
            "Error cargando el regalo:",
            error
        );

    }

}

export function updateStarScene(){

    if(
        loaded &&
        currentModule &&
        currentModule.update
    ){

        currentModule.update();

    }

}

export function drawStarScene(ctx){

    if(
        !loaded ||
        !currentModule
    ){

        return;

    }

    if(currentModule.draw){

        currentModule.draw(ctx);

    }

}

export function exitStarScene(){

    if(
        currentModule &&
        currentModule.destroy
    ){

        currentModule.destroy();

    }

    currentModule = null;
    loaded = false;

}