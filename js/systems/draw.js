export function drawGlow(
    ctx,
    x,
    y,
    radius,
    intensity = 1
){

    const gradient = ctx.createRadialGradient(

        x,
        y,
        0,

        x,
        y,
        radius

    );


    gradient.addColorStop(

        0,

        `rgba(255,255,255,${0.45 * intensity})`

    );


    gradient.addColorStop(

        0.35,

        `rgba(255,255,255,${0.18 * intensity})`

    );


    gradient.addColorStop(

        1,

        "rgba(255,255,255,0)"

    );


    ctx.beginPath();

    ctx.arc(

        x,
        y,
        radius,
        0,
        Math.PI * 2

    );


    ctx.fillStyle = gradient;

    ctx.fill();

}



export function drawStar(
    ctx,
    x,
    y,
    size
){

    ctx.save();


    ctx.beginPath();


    // punta superior

    ctx.moveTo(
        x,
        y - size
    );


    // derecha

    ctx.lineTo(
        x + size * 0.35,
        y
    );


    // inferior

    ctx.lineTo(
        x,
        y + size
    );


    // izquierda

    ctx.lineTo(
        x - size * 0.35,
        y
    );


    ctx.closePath();


    ctx.fill();


    // brillo horizontal

    ctx.beginPath();


    ctx.moveTo(
        x - size,
        y
    );


    ctx.lineTo(
        x + size,
        y
    );


    ctx.strokeStyle="white";

    ctx.lineWidth=1;


    ctx.stroke();


    ctx.restore();

}



export function drawSpark(
    ctx,
    x,
    y,
    size,
    alpha
){

    ctx.save();


    ctx.globalAlpha=alpha;


    ctx.beginPath();


    ctx.moveTo(
        x,
        y-size
    );


    ctx.lineTo(
        x,
        y+size
    );


    ctx.moveTo(
        x-size,
        y
    );


    ctx.lineTo(
        x+size,
        y
    );


    ctx.strokeStyle="white";

    ctx.lineWidth=1;


    ctx.stroke();


    ctx.restore();

}



export function drawLine(
    ctx,
    x1,
    y1,
    x2,
    y2,
    progress,
    glow = 0
){

    ctx.save();


    ctx.beginPath();


    ctx.moveTo(
        x1,
        y1
    );


    ctx.lineTo(

        x1 + (x2-x1)*progress,

        y1 + (y2-y1)*progress

    );


    if(glow > 0){

        ctx.strokeStyle = `rgba(180,200,255,${0.25*glow})`;
        ctx.lineWidth = 4*glow;
        ctx.stroke();

    }


    ctx.strokeStyle=`rgba(255,255,255,${0.8+0.2*glow})`;

    ctx.lineWidth=1.5+glow*0.8;


    ctx.stroke();


    ctx.restore();

}



export function drawAmbientStars(ctx, w, h){

    for(let index = 0; index < 70; index++){

        const x = (index * 127.3) % w;
        const y = (index * 73.1) % h;

        ctx.globalAlpha = .12 + (index % 5) * .035;
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(x, y, .5 + (index % 3) * .35, 0, Math.PI * 2);
        ctx.fill();

    }

    ctx.globalAlpha = 1;

}



export function roundedRectPath(ctx, x, y, width, height, radius){

    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();

}