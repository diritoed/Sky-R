import { State } from "../state.js";

import {
    drawLine
} from "./draw.js";

import {
    playChime
} from "./audio.js";




let connections = [];

let celebrationProgress = 0;
let burstTime = -1;



export function resetConstellation(){


    connections = [];

    State.constellationOrder = [];

    State.visitedStars = [];

    State.completedStars = 0;

    State.constellationComplete = false;

    celebrationProgress = 0;

    burstTime = -1;


}





export function registerStar(star){


    if(!star){

        return;

    }



    const exists =

        State.constellationOrder
        .some(

            item =>
            item.id === star.id

        );



    if(exists){

        return;

    }



    // Guardamos orden

    State.constellationOrder.push(star);

    star.visit();

    playChime(880, 0.6, 0.15);



    State.visitedStars.push(star.id);



    State.completedStars =
        State.visitedStars.length;



    /*
        Crear conexión con
        la estrella anterior
    */


    if(
        State.constellationOrder.length > 1
    ){


        const previous =

            State.constellationOrder[
                State.constellationOrder.length-2
            ];



        connections.push({

            from:previous,

            to:star,

            progress:0

        });



    }



    if(
        State.completedStars >= 5
    ){


        if(!State.constellationComplete){

            burstTime = 0;

        }


        State.constellationComplete=true;

    }



}





export function updateConstellation(){



    connections.forEach(connection=>{


        if(
            connection.progress < 1
        ){


            connection.progress += 0.03;



            if(
                connection.progress > 1
            ){

                connection.progress=1;

            }


        }


    });



    if(
        State.constellationComplete &&
        celebrationProgress < 1
    ){

        celebrationProgress =
            Math.min(1, celebrationProgress + 0.01);

    }



    if(burstTime >= 0){

        burstTime += 0.016;

        if(burstTime > 1.6){

            burstTime = -1;

        }

    }


}





export function drawConstellation(ctx){



    connections.forEach(connection=>{


        drawLine(

            ctx,

            connection.from.x,

            connection.from.y,

            connection.to.x,

            connection.to.y,

            connection.progress,

            celebrationProgress

        );


    });



    if(burstTime >= 0 && !State.motionReduced){

        drawBurst(ctx);

    }



}



function drawBurst(ctx){


    const t = burstTime/1.6;

    const eased = 1 - Math.pow(1-t, 3);


    State.constellationOrder.forEach(star=>{


        const radius = 10 + eased*70;

        const alpha = (1-t)*0.5;


        ctx.save();

        ctx.beginPath();
        ctx.arc(star.x, star.y, radius, 0, Math.PI*2);
        ctx.strokeStyle = `rgba(200,215,255,${alpha})`;
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.restore();


    });


}



export function getConnections(){


    return connections;


}



export function getCelebrationProgress(){


    return celebrationProgress;


}
