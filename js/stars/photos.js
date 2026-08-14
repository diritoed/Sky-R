import { State } from "../state.js";
import { changeScene } from "../systems/transitions.js";
import { registerStar } from "../systems/constellation.js";
import { drawAmbientStars, roundedRectPath } from "../systems/draw.js";
import { canvas } from "../main.js";

const FILENAMES = [
    "photo-01.jpg","photo-02.jpg","photo-03.jpg","photo-04.jpg",
    "photo-05.jpg","photo-06.jpg","photo-07.jpg","photo-08.jpg",
    "photo-09.jpg","photo-10.jpg","photo-11.jpg","photo-12.jpg"
];

const exitId = "giftExit";
const GAP = 22;
const SIDE_MARGIN = 60;

let cards = [];
let introTime = 0;

let scrollX = 0;
let maxScroll = 0;

let dragging = null;
let dragStartPointer = 0;
let dragStartScroll = 0;


export function init(){

    introTime = 0;
    scrollX = 0;
    dragging = null;

    cards = FILENAMES.map((name, index) => {

        const image = new Image();
        const card = {
            img: image,
            loaded: false,
            rotation: ((index % 2 === 0) ? -1 : 1) * (2 + Math.random()*4) * Math.PI/180,
            yOffset: ((index % 3) - 1) * 16
        };

        image.onload = () => { card.loaded = true; };
        image.src = `assets/photos/${name}`;

        return card;

    });

    mountExit();

    canvas.addEventListener("pointerdown", handlePointerDown);
    canvas.addEventListener("wheel", handleWheel, { passive:false });

    window.removeEventListener("keydown", handleKeydown);
    window.addEventListener("keydown", handleKeydown);

}


function mountExit(){

    document.getElementById(exitId)?.remove();

    const exit = document.createElement("button");
    exit.id = exitId;
    exit.type = "button";
    exit.setAttribute("aria-label", "Volver a la constelación");
    exit.innerHTML = `
        <svg class="gift-exit__icon" viewBox="0 0 48 48" fill="none" aria-hidden="true">
            <path d="M12 31 22 20l13 7" />
            <path d="M16 14h15" />
            <circle cx="12" cy="31" r="2.5" />
            <circle cx="22" cy="20" r="2.5" />
            <circle cx="35" cy="27" r="2.5" />
            <path d="m14 14 4-4 4 4" />
        </svg>
    `;
    exit.addEventListener("click", returnToHub);
    document.body.appendChild(exit);

}


function cardHeight(){

    return Math.min(300, State.h*0.42);

}


function computeLayout(){

    const height = cardHeight();
    let cursor = SIDE_MARGIN;
    const layout = [];

    cards.forEach((card, index) => {

        const ratio = (card.loaded && card.img.naturalHeight)
            ? card.img.naturalWidth/card.img.naturalHeight
            : 1;

        const width = height*ratio;

        layout.push({ card, index, x:cursor, width, height });

        cursor += width + GAP;

    });

    return { layout, totalWidth: cursor + SIDE_MARGIN };

}


function scrollbarTrack(){

    const width = Math.min(420, State.w*0.62);

    return {
        x: (State.w-width)/2,
        y: State.h*0.86,
        width,
        height: 14
    };

}


function clampScroll(value){

    return Math.max(0, Math.min(maxScroll, value));

}


export function update(){

    introTime += 0.016;

    const { totalWidth } = computeLayout();

    maxScroll = Math.max(0, totalWidth - State.w);
    scrollX = clampScroll(scrollX);

}


export function draw(ctx){

    ctx.save();

    ctx.fillStyle = "#020207";
    ctx.fillRect(0, 0, State.w, State.h);
    drawAmbientStars(ctx, State.w, State.h);

    drawCards(ctx);
    drawScrollbar(ctx);

    ctx.restore();

}


function drawCards(ctx){

    const { layout } = computeLayout();
    const centerY = State.h*0.46;

    layout.forEach(({ card, index, x, width, height }) => {

        const screenX = x - scrollX;

        if(screenX+width < -40 || screenX > State.w+40){

            return;

        }

        const reveal =
            State.motionReduced
                ? 1
                : Math.max(0, Math.min(1, (introTime-index*0.06)/0.5));

        const bob =
            State.motionReduced
                ? 0
                : Math.sin(introTime*1.1+index)*4;

        ctx.save();
        ctx.globalAlpha = reveal;
        ctx.translate(
            screenX+width/2,
            centerY+card.yOffset+bob+(1-reveal)*26
        );
        ctx.rotate(card.rotation);

        const frameW = width+16;
        const frameH = height+16;

        ctx.save();
        ctx.shadowColor = "rgba(0,0,0,.55)";
        ctx.shadowBlur = 20;
        ctx.shadowOffsetY = 10;
        roundedRectPath(ctx, -frameW/2, -frameH/2, frameW, frameH, 6);
        ctx.fillStyle = "rgba(250,250,252,.97)";
        ctx.fill();
        ctx.restore();

        if(card.loaded){

            ctx.save();
            roundedRectPath(ctx, -width/2, -height/2, width, height, 3);
            ctx.clip();
            ctx.drawImage(card.img, -width/2, -height/2, width, height);
            ctx.restore();

        }
        else{

            const pulse =
                State.motionReduced
                    ? 0.5
                    : 0.5 + Math.sin(introTime*3+index)*0.5;

            roundedRectPath(ctx, -width/2, -height/2, width, height, 3);
            ctx.fillStyle = `rgba(20,22,38,${0.6+pulse*0.2})`;
            ctx.fill();

        }

        ctx.restore();

    });

}


function drawScrollbar(ctx){

    if(maxScroll <= 0){

        return;

    }

    const track = scrollbarTrack();

    ctx.save();

    roundedRectPath(ctx, track.x, track.y+5, track.width, 3, 1.5);
    ctx.fillStyle = "rgba(255,255,255,.14)";
    ctx.fill();

    const thumbWidth = Math.max(46, track.width * (State.w/(maxScroll+State.w)));
    const thumbX = track.x + (scrollX/maxScroll) * (track.width-thumbWidth);

    roundedRectPath(ctx, thumbX, track.y+3, thumbWidth, 7, 3.5);
    ctx.fillStyle = "rgba(210,220,255,.85)";
    ctx.shadowColor = "rgba(180,196,255,.6)";
    ctx.shadowBlur = 8;
    ctx.fill();

    ctx.restore();

}


function pointerPos(event){

    const rect = canvas.getBoundingClientRect();

    return {
        x: event.clientX-rect.left,
        y: event.clientY-rect.top
    };

}


function handlePointerDown(event){

    const p = pointerPos(event);
    const track = scrollbarTrack();

    if(
        maxScroll > 0 &&
        p.y >= track.y && p.y <= track.y+track.height &&
        p.x >= track.x && p.x <= track.x+track.width
    ){

        dragging = "scrollbar";
        setScrollFromTrackX(p.x, track);

    }
    else{

        dragging = "content";
        dragStartPointer = p.x;
        dragStartScroll = scrollX;

    }

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);

}


function handlePointerMove(event){

    const p = pointerPos(event);

    if(dragging === "scrollbar"){

        setScrollFromTrackX(p.x, scrollbarTrack());

    }
    else if(dragging === "content"){

        scrollX = clampScroll(dragStartScroll - (p.x-dragStartPointer));

    }

}


function handlePointerUp(){

    dragging = null;

    window.removeEventListener("pointermove", handlePointerMove);
    window.removeEventListener("pointerup", handlePointerUp);

}


function setScrollFromTrackX(x, track){

    const ratio = (x-track.x)/track.width;

    scrollX = clampScroll(ratio*maxScroll);

}


function handleWheel(event){

    event.preventDefault();

    const delta =
        Math.abs(event.deltaX) > Math.abs(event.deltaY)
            ? event.deltaX
            : event.deltaY;

    scrollX = clampScroll(scrollX+delta);

}


function handleKeydown(event){

    if(event.key === "ArrowLeft"){

        event.preventDefault();
        scrollX = clampScroll(scrollX-260);

    }

    if(event.key === "ArrowRight"){

        event.preventDefault();
        scrollX = clampScroll(scrollX+260);

    }

    if(event.key === "Escape"){

        event.preventDefault();
        returnToHub();

    }

}


function returnToHub(){

    const origin = State.activeStar ? { x: State.activeStar.x, y: State.activeStar.y } : null;

    registerStar(State.activeStar);
    State.activeStar?.deselect();
    destroy();
    State.activeStar = null;
    changeScene(() => { State.scene = "hub"; }, origin);

}


export function destroy(){

    canvas.removeEventListener("pointerdown", handlePointerDown);
    canvas.removeEventListener("wheel", handleWheel);
    window.removeEventListener("pointermove", handlePointerMove);
    window.removeEventListener("pointerup", handlePointerUp);
    window.removeEventListener("keydown", handleKeydown);

    document.getElementById(exitId)?.remove();

    cards = [];

}
