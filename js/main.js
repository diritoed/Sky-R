import { State } from "./state.js";


import {

    initBackground,
    updateBackground,
    drawBackground

} from "./systems/background.js";


import {

    initInput

} from "./systems/input.js";


import {

    updateIntro,
    drawIntro,
    beginHubEntry

} from "./scenes/intro.js";


import {

    updateHub,
    drawHub

} from "./scenes/hub.js";


import {

    updateStarScene,
    drawStarScene

} from "./scenes/starScene.js";


import {

    updateFinale,
    drawFinale

} from "./scenes/finale.js";


import {

    updateTransition,
    drawTransition

} from "./systems/transitions.js";


import {

    unlockAudio

} from "./systems/audio.js";



const canvas =
document.getElementById("canvas");


const ctx =
canvas.getContext("2d");


export {

    canvas,
    ctx

};




const starBtn =
document.getElementById("starBtn");




function resize(){

    const pixelRatio =
        Math.min(window.devicePixelRatio || 1, 2);

    State.w = window.innerWidth;
    State.h = window.innerHeight;

    canvas.width = Math.round(State.w * pixelRatio);
    canvas.height = Math.round(State.h * pixelRatio);

    ctx.setTransform(
        pixelRatio,
        0,
        0,
        pixelRatio,
        0,
        0
    );



    initBackground();


}





window.addEventListener(

"resize",

resize

);





starBtn.onclick=()=>{


    unlockAudio();


    starBtn.classList.remove("show");


    beginHubEntry();


};






function update(){



    updateBackground();


    updateTransition();



    switch(State.scene){



        case "intro":


            updateIntro();


        break;



        case "hub":


            updateHub();


        break;



        case "star":


            updateStarScene();


        break;



        case "finale":


            updateFinale();


        break;



    }



}






function draw(){



    ctx.clearRect(

        0,

        0,

        State.w,

        State.h

    );



    ctx.fillStyle="#020207";


    ctx.fillRect(

        0,

        0,

        State.w,

        State.h

    );



    drawBackground(ctx);




    switch(State.scene){



        case "intro":


            drawIntro(ctx);


        break;




        case "hub":


            drawHub(ctx);


        break;




        case "star":


            drawStarScene(ctx);


        break;




        case "finale":


            drawFinale(ctx);


        break;




    }



    drawTransition(ctx);



}







function loop(){


    requestAnimationFrame(loop);


    update();


    draw();


}






resize();


initInput(canvas);


loop();
