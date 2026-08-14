import { State } from "../state.js";

let particles = [];

export function createParticlesFromText(line1,line2){

    particles=[];

    if(!State.w || !State.h){

        // el lienzo aun no tiene tamaño real; sin texto esta vez
        return;

    }

    const temp=document.createElement("canvas");
    const tctx=temp.getContext("2d");

    temp.width=State.w;
    temp.height=State.h;

    tctx.fillStyle="white";
    tctx.font=`${Math.max(22, Math.min(38, State.w*0.045))}px Georgia, serif`;
    tctx.textAlign="center";

    tctx.fillText(line1,State.w/2,State.h/2-30);
    tctx.fillText(line2,State.w/2,State.h/2+30);

    const data=tctx.getImageData(0,0,State.w,State.h).data;

    for(let y=0;y<State.h;y+=6){
        for(let x=0;x<State.w;x+=6){

            let i=(y*State.w+x)*4;

            if(data[i+3]>150){

                // origen disperso, como polvo de nebulosa
                const angle = Math.random()*Math.PI*2;
                const radius = State.w*0.35 + Math.random()*State.w*0.35;

                particles.push({
                    startX: State.w/2 + Math.cos(angle)*radius,
                    startY: State.h/2 + Math.sin(angle)*radius*(State.h/State.w),
                    targetX:x,
                    targetY:y,
                    x:x,
                    y:y,
                    vx:(Math.random()-0.5)*3,
                    vy:(Math.random()-0.5)*3,
                    angle:Math.random()*Math.PI*2,
                    radius:Math.random()*200
                });
            }
        }
    }
}


export function updateCoalesce(progress){

    const eased = 1-Math.pow(1-Math.min(1,Math.max(0,progress)),3);

    particles.forEach(p=>{

        p.x = p.startX + (p.targetX-p.startX)*eased;
        p.y = p.startY + (p.targetY-p.startY)*eased;

    });

}


export function updateParticles(scene){
    particles.forEach(p=>{

        if(scene==="explode"){
            p.x+=p.vx;
            p.y+=p.vy;
        }

        if(scene==="float"){
            p.x+=p.vx*0.2;
            p.y+=p.vy*0.2;
        }

        if(scene==="spiral"){
            p.angle+=0.15;
            p.radius*=0.92;

            p.x = State.w/2 + Math.cos(p.angle)*p.radius;
            p.y = State.h/2 + Math.sin(p.angle)*p.radius;
        }
    });
}

export function drawParticles(ctx, alpha=1){
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle="white";
    particles.forEach(p=>{
        ctx.fillRect(p.x,p.y,2,2);
    });
    ctx.restore();
}

export function clearParticles(){
    particles=[];
}
