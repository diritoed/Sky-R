import { State } from "../state.js";


/*
    Cambia de escena.

    Sin "origin": fundido plano a negro.

    Con "origin" ({x,y}): un iris que se
    cierra sobre ese punto y luego se
    vuelve a abrir desde ahí mismo -como
    un zoom hacia/desde una estrella-.

    "action" se ejecuta a medio camino,
    cuando la pantalla está completamente
    cubierta, para que el salto sea invisible.
*/

export function changeScene(action, origin = null){


    State.transition.active = true;

    State.transition.progress = 0;

    State.transition.pendingAction = action;

    State.transition.switched = false;

    State.transition.origin = origin;


}




export function updateTransition(){


    if(
        !State.transition.active
    ){

        return;

    }



    State.transition.progress += 0.045;



    if(
        State.transition.progress >= 0.5 &&
        !State.transition.switched
    ){

        State.transition.switched = true;


        if(State.transition.pendingAction){

            State.transition.pendingAction();

            State.transition.pendingAction = null;

        }

    }



    if(
        State.transition.progress >= 1
    ){

        State.transition.progress = 1;

        State.transition.active = false;

    }


}




export function drawTransition(ctx){


    if(
        !State.transition.active
    ){

        return;

    }



    const p =
        State.transition.progress;


    if(State.transition.origin){

        drawIrisWipe(ctx, p, State.transition.origin);
        return;

    }



    const alpha =
        p < 0.5
            ? p / 0.5
            : (1 - p) / 0.5;



    ctx.save();


    ctx.fillStyle =
        `rgba(2,2,7,${alpha})`;


    ctx.fillRect(

        0,

        0,

        State.w,

        State.h

    );


    ctx.restore();


}




function drawIrisWipe(ctx, p, origin){


    const maxRadius =
        Math.hypot(

            Math.max(origin.x, State.w-origin.x),

            Math.max(origin.y, State.h-origin.y)

        )
        *
        1.05;


    const radius =
        p < 0.5
            ? maxRadius * (1 - p/0.5)
            : maxRadius * ((p-0.5)/0.5);


    ctx.save();


    ctx.beginPath();

    ctx.rect(0, 0, State.w, State.h);

    ctx.arc(origin.x, origin.y, Math.max(0, radius), 0, Math.PI*2);


    ctx.fillStyle = "#020207";

    ctx.fill("evenodd");


    ctx.restore();


}




export function isTransitioning(){


    return State.transition.active;


}
