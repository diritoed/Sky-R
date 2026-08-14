import { State } from "../state.js";

let stars = [];

export function initBackground(){
    stars = [];
    for(let i=0;i<160;i++){
        stars.push({
            x:Math.random()*State.w,
            y:Math.random()*State.h,
            r:Math.random()*1.5 + 0.3,
            speed:Math.random()*0.3 + 0.05,
            alpha:Math.random(),
            twinkle:Math.random()*0.02 + 0.005
        });
    }
}

export function updateBackground(){
    stars.forEach(s=>{
        if(!State.motionReduced){
            s.y += s.speed;
            if(s.y > State.h) s.y = 0;
        }

        s.alpha += s.twinkle;
        if(s.alpha > 1 || s.alpha < 0){
            s.twinkle *= -1;
        }
    });
}

export function drawBackground(ctx){
    stars.forEach(s=>{
        ctx.globalAlpha = s.alpha;
        ctx.beginPath();
        ctx.arc(s.x,s.y,s.r,0,Math.PI*2);
        ctx.fillStyle="white";
        ctx.fill();
    });
    ctx.globalAlpha = 1;
}