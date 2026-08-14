import { State } from "../state.js";

// dedos son menos precisos que un cursor
const HIT_RADIUS =
    window.matchMedia("(pointer: coarse)").matches
        ? 38
        : 25;

export class StarObject {


    constructor(data){


        this.id = data.id;

        this.module = data.module;


        // posición base

        this.baseX = data.x;

        this.baseY = data.y;


        // posición dibujada

        this.x = 0;

        this.y = 0;



        // tamaño

        this.baseRadius = 6;

        this.radius = this.baseRadius;



        // estados

        this.alpha = 0;

        this.glow = 0;

        this.hover = 0;

        this.selected = false;

        this.visited = data.completed;



        // animación individual

        this.offset =
            Math.random() * Math.PI * 2;


        this.orbitSpeed =
            0.0005 +
            Math.random()*0.0005;


        this.orbitSize =
            1 +
            Math.random()*2;



        // click

        this.clickScale = 0;

    }



    update(){


        const time =
            performance.now();



        /*
            Aparición inicial
        */

        if(this.alpha < 1){

            this.alpha += 0.02;

        }



        /*
            Movimiento orbital mínimo

            La estrella nunca está
            completamente quieta
        */


        const orbit =
            State.motionReduced
                ? 0
                : Math.sin(
                    time*this.orbitSpeed+
                    this.offset
                )
                *
                this.orbitSize;



        this.x =
            this.baseX *
            State.w
            +
            orbit;



        this.y =
            this.baseY *
            State.h
            +
            orbit;



        /*
            Respiración
        */


        this.radius =
            this.baseRadius +
            Math.sin(
                time*0.002+
                this.offset
            )
            *
            0.8;



        /*
            Hover
        */


        if(State.hoverStar === this){

            this.hover += 0.08;

        }
        else{

            this.hover -= 0.05;

        }


        this.hover =
            Math.max(
                0,
                Math.min(
                    1,
                    this.hover
                )
            );



        /*
            Brillo

            Base + hover
        */


        let targetGlow =
            0.15 +
            (this.visited ? 0.24 : 0) +
            (State.constellationComplete ? 0.15 : 0) +
            this.hover*0.8;



        if(this.selected){

            targetGlow=1;

        }



        this.glow +=

            (
                targetGlow -
                this.glow
            )
            *
            0.08;



        /*
            Animación de selección
        */


        if(this.clickScale > 0){

            this.clickScale -=0.04;


            if(this.clickScale < 0){

                this.clickScale=0;

            }

        }


    }



    select(){


        this.selected=true;


        this.clickScale=1;


    }



    visit(){


        this.visited=true;

    }


    deselect(){

        this.selected=false;


    }



    contains(x,y){


        const dx =
            x-this.x;


        const dy =
            y-this.y;



        return (

            Math.sqrt(
                dx*dx+
                dy*dy
            )

            <

            HIT_RADIUS

        );


    }



}
