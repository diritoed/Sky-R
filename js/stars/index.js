import { State } from "../state.js";

import { STARS_DATA } from "../config/starsData.js";

import { StarObject } from "./starObject.js";

import {
    drawStar,
    drawGlow
} from "../systems/draw.js";

import {
    changeScene
} from "../systems/transitions.js";

import {
    hideFinaleButton
} from "../scenes/hub.js";

import {
    stopAmbient,
    playChime
} from "../systems/audio.js";

/*
    La cancion ambiental sigue sonando en
    Letter y Photos (no tienen audio propio);
    se detiene solo al entrar a una estrella
    que trae su propio sonido.
*/
const STARS_WITH_OWN_AUDIO = ["music", "illustration", "video"];



let stars=[];



export function initStars(){


    stars =
    STARS_DATA.map(

        data =>
        new StarObject(data)

    );


}




export function updateStars(){


    stars.forEach(star=>{

        star.update();

    });


}




export function drawStars(ctx){


    stars.forEach(star=>{


        drawGlow(

            ctx,

            star.x,

            star.y,

            40 * (1 + star.clickScale*0.6),

            star.glow

        );



        ctx.save();


        ctx.globalAlpha =
        star.alpha;



        ctx.fillStyle =
            star.visited
                ? "#dce6ff"
                : "white";



        drawStar(

            ctx,

            star.x,

            star.y,

            star.radius * (1 + star.clickScale*0.9)

        );



        ctx.restore();


    });


}





export function updateHover(){


    State.hoverStar=null;



    for(const star of stars){


        if(

            star.contains(

                State.mouse.x,

                State.mouse.y

            )

        ){


            State.hoverStar=star;


            break;


        }


    }



}





export function clickStar(){



    for(const star of stars){



        if(

            star.contains(

                State.mouse.x,

                State.mouse.y

            )

        ){



            console.log(
                "Seleccionada:",
                star.id
            );



            star.select();



            hideFinaleButton();

            playChime(660, 0.45, 0.14);



            State.activeStar=star;



            /*
                Cargar escena del regalo
                a mitad del fundido.

                La conexión con la constelación
                se traza al volver, no ahora.

                stopAmbient() va aqui adentro, no
                antes: mientras el fundido sigue
                a la mitad, State.scene sigue
                siendo "hub" un par de frames mas,
                y el loop del hub volveria a
                arrancar el ambiente si se detiene
                demasiado pronto.
            */


            changeScene(()=>{

                State.scene="star";

                if(STARS_WITH_OWN_AUDIO.includes(star.id)){

                    stopAmbient();

                }

                import("../scenes/starScene.js")

                .then(scene=>{

                    scene.enterStarScene();

                });

            }, { x: star.x, y: star.y });



            return;



        }



    }



}




export function getStars(){


    return stars;


}
