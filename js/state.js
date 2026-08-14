const reducedMotionQuery =
    window.matchMedia("(prefers-reduced-motion: reduce)");


export const State = {


    w: window.innerWidth,

    h: window.innerHeight,


    scene:"intro",


    showStars:false,


    activeStar:null,


    mouse:{

        x:0,

        y:0

    },


    hoverStar:null,


    constellationOrder:[],


    visitedStars:[],

    // preferencia de "reducir movimiento" del sistema
    motionReduced: reducedMotionQuery.matches,

    transition:{
        active:false,
        progress:0,
        pendingAction:null,
        switched:false,
        origin:null
    }


};


reducedMotionQuery.addEventListener("change", event=>{

    State.motionReduced = event.matches;

});
