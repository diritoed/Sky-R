import { State } from "../state.js";
import { changeScene } from "../systems/transitions.js";
import { registerStar } from "../systems/constellation.js";


const paragraphs = [

    `Siempre me ha parecido curioso cómo algunos lugares terminan significando mucho más de lo que aparentan. Uno llega pensando que solo será un sitio de paso, un lugar donde coincidir un rato antes de seguir su camino. Pero, sin darse cuenta, hay momentos en los que ese lugar empieza a sentirse diferente. No porque cambie el paisaje, sino porque alguien dejó algo de sí ahí, y cuando vuelves ya no se siente igual.`,

    `A veces pienso que las personas son como viajeros. No porque anden buscando un lugar donde quedarse, sino porque disfrutan recorrer distintos caminos. Se detienen un momento, conocen a las personas que aparecen en ese momento, comparten un poco de su tiempo y después continúan. Mientras están ahí no hacen mucho ruido, pero cuando uno mira hacia atrás termina notando que el camino fue un poco más agradable mientras estuvieron.`,

    `Durante mucho tiempo pensé que las personas así simplemente aparecían para compartir un momento del camino y luego seguir el suyo, como pasa con casi todo el mundo. Por eso nunca imaginé que terminaría prestándole tanta atención a una de ellas. Poco a poco me di cuenta de que hay personas que no cambian un lugar por lo que hacen, sino por la manera en que están presentes. Después de coincidir con ellas, uno vuelve al mismo sitio, pero ya no lo siente igual.`,

    `Con el tiempo entendí que esa viajera ya no era solo una idea. Sin darme cuenta empecé a reconocerla en conversaciones sencillas, en silencios que nunca se sentían incómodos y en esa forma tan tranquila de recorrer los días. Fue ahí cuando entendí que ya no estaba pensando en un camino cualquiera, sino en la persona que, casi sin proponérselo, había terminado ocupando un lugar muy especial en él.`,

    `Siempre he pensado que las relaciones no se construyen por un solo momento importante, sino por muchos detalles pequeños que, por separado, parecen no tener demasiado valor. Una conversación que continúa cuando pudo haber terminado, una pregunta hecha por simple interés, un saludo inesperado o esas veces en las que el otro también decide dar un paso. Sé que no todas las personas llegan a relacionarse de la misma manera, y quizá por eso terminé apreciando tanto que, poco a poco, también hubiera interés en seguir compartiendo este camino.`,

    `He conocido a muchas personas y cada una me ha dejado algo distinto. También hubo veces en las que sentía que, si quería que una relación siguiera existiendo, tenía que ser yo quien diera un paso más. Quizá por eso me sorprendió encontrar una dinámica diferente. Había días en los que yo iniciaba una conversación y otros en los que lo hacías tú; momentos en los que uno hablaba más y otros en los que simplemente bastaba con saber que el otro seguía ahí. No era cuestión de quién hacía más, sino de sentir que los dos seguíamos teniendo razones para estar presentes. Fue algo muy sencillo, pero terminó haciéndome valorar mucho más lo que significa que dos personas quieran seguir compartiendo el mismo camino.`,

    `Hay algo de ti que siempre me ha llamado la atención. Nunca he sentido que necesites hacer mucho para que alguien note que estás ahí. No eres de llenar los silencios, ni de hablar por hablar, ni de intentar caerle bien a todo el mundo. Más bien siento que eres de las personas que, cuando deciden quedarse, lo hacen porque realmente disfrutan estar ahí. Y creo que eso hace que el tiempo compartido termine teniendo mucho más valor.`,

    `También me gusta que muchas de las cosas que haces parecen salirte de manera natural. A veces es recordar un detalle que yo mismo ya había olvidado, otras es preguntar algo que quizá para ti no tenga demasiada importancia o simplemente aparecer cuando te nace hacerlo. Puede que nunca las veas como grandes acciones, pero son justamente esas cosas pequeñas las que terminan diciendo mucho más de lo que imaginas.`,

    `Creo que esa es una de las razones por las que me gusta tanto compartir tiempo contigo. No porque siempre estemos haciendo algo especial, sino porque nunca he sentido que tengas que esforzarte por ser alguien distinta. Cuando hablamos simplemente eres tú, y creo que eso es de las cosas que más he llegado a valorar.`,

    `Si alguien me preguntara por qué disfruto tanto seguir compartiendo este camino, sinceramente no creo que pudiera responder con una sola razón. No es una conversación en particular, ni un recuerdo específico, ni una cualidad aislada. Creo que es más la tranquilidad que se fue construyendo con el tiempo. La de poder compartir una idea, una ocurrencia, una duda o incluso un silencio sin sentir que hace falta pensar demasiado para hacerlo. Al final, poder ser uno mismo con alguien es mucho más difícil de lo que parece, y creo que eso ha sido de las cosas que más he llegado a valorar.`,

    `Tampoco creo que el valor de una persona dependa de una sola cualidad. Siempre va a existir alguien más paciente, más divertido o con gustos parecidos. Lo que realmente termina haciendo la diferencia es la forma en que todas esas pequeñas cosas coinciden en una misma persona. Muchas personas pueden tener alguna de ellas, pero pocas veces me ha pasado encontrar tantas en alguien y sentir que hacen tan agradable seguir compartiendo el camino.`,

    `Y creo que eso es todo lo que quería dejar escrito con esto. No porque haga falta encontrar una forma exacta de explicar lo que alguien puede llegar a significar, sino porque me gusta que, después de todo este tiempo, siga existiendo un camino que podemos recorrer juntos. Sé que con el tiempo cada persona cambia, aparecen nuevas cosas, nuevos lugares y nuevas etapas, pero también espero que entre todo eso sigamos encontrando momentos para coincidir, hablar de cualquier cosa y compartir un poco de lo que nos vaya pasando.`,

    `No sé qué tan largo vaya a ser este camino, y tampoco creo que haga falta saberlo ahora. Por mi parte, quiero seguir acompañándote mientras avanzamos, conocer esos lugares que todavía quedan por recorrer y ver qué termina apareciendo en el camino. Y, sinceramente, me alegra que entre tantos caminos y tantas personas que han pasado por ellos, este haya terminado siendo uno de los que decidí seguir.`

];


const slides = [
    paragraphs.slice(0, 3),
    paragraphs.slice(3, 6),
    paragraphs.slice(6, 9),
    paragraphs.slice(9, 11),
    paragraphs.slice(11, 13)
];


let currentSlide = 0;
let transitionPhase = "in";
let transitionProgress = 0;
let changeDirection = 1;

let motes = [];
let motesTime = 0;


export function init(){

    currentSlide = 0;
    transitionPhase = "in";
    transitionProgress = 0;
    changeDirection = 1;
    motesTime = 0;

    motes = Array.from({ length:18 }, () => ({
        x: Math.random(),
        y: Math.random(),
        size: 0.5+Math.random()*1.2,
        speed: 0.05+Math.random()*0.08,
        offset: Math.random()*Math.PI*2
    }));

    window.removeEventListener("keydown", handleKeydown);
    window.addEventListener("keydown", handleKeydown);

    createControls();

}


export function update(){

    if(!State.motionReduced){

        motesTime += 0.016;

    }

    if(transitionPhase === "idle"){

        return;

    }

    transitionProgress = Math.min(1, transitionProgress + 0.055);

    if(transitionProgress < 1){

        return;

    }

    if(transitionPhase === "out"){

        currentSlide += changeDirection;
        transitionPhase = "in";
        transitionProgress = 0;
        updateControls();
        return;

    }

    transitionPhase = "idle";
    transitionProgress = 1;
    updateControls();

}


export function draw(ctx){

    ctx.save();

    drawBackground(ctx);
    drawMotes(ctx);

    const layout = getCardLayout();

    drawCard(ctx, layout);

    const textAnimation = getTextAnimation();

    ctx.save();
    ctx.globalAlpha = textAnimation.opacity;
    ctx.translate(textAnimation.offsetX, 0);

    drawSlide(ctx, layout);

    ctx.restore();
    ctx.restore();

}


function getCardLayout(){

    const isNarrow = State.w < 600;
    const marginX = Math.min(isNarrow ? 26 : 110, State.w * (isNarrow ? 0.07 : 0.12));
    const marginTop = Math.min(isNarrow ? 70 : 60, State.h * (isNarrow ? 0.12 : 0.09));
    const marginBottom = Math.min(isNarrow ? 104 : 100, State.h * (isNarrow ? 0.17 : 0.14));

    return {
        x:marginX,
        y:marginTop,
        width:State.w - marginX * 2,
        height:Math.max(180, State.h - marginTop - marginBottom),
        radius:isNarrow ? 16 : 20,
        isNarrow
    };

}


function drawCard(ctx, layout){

    const glow = ctx.createRadialGradient(
        State.w / 2,
        State.h / 2,
        40,
        State.w / 2,
        State.h / 2,
        Math.max(State.w, State.h) * 0.7
    );

    glow.addColorStop(0, "rgba(143,160,255,0.1)");
    glow.addColorStop(1, "rgba(0,0,0,0)");

    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, State.w, State.h);

    roundRect(ctx, layout.x, layout.y, layout.width, layout.height, layout.radius);
    ctx.fillStyle = "rgba(8,10,29,0.8)";
    ctx.fill();
    ctx.strokeStyle = "rgba(205,217,255,0.24)";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.save();
    roundRect(ctx, layout.x + 1, layout.y + 1, layout.width - 2, layout.height - 2, layout.radius - 1);
    ctx.clip();

    const cardGlow = ctx.createLinearGradient(layout.x, layout.y, layout.x + layout.width, layout.y + layout.height);
    cardGlow.addColorStop(0, "rgba(137,159,255,0.08)");
    cardGlow.addColorStop(0.42, "rgba(255,255,255,0)");
    cardGlow.addColorStop(1, "rgba(142,101,222,0.06)");
    ctx.fillStyle = cardGlow;
    ctx.fillRect(layout.x, layout.y, layout.width, layout.height);
    ctx.restore();

    drawDecorativeStars(ctx, layout);

}


function drawSlide(ctx, layout){

    const horizontalPadding = layout.isNarrow ? 24 : 55;
    const textX = layout.x + horizontalPadding;
    const textY = layout.y + (layout.isNarrow ? 30 : 40);
    const textWidth = layout.width - horizontalPadding * 2;
    const maxTextHeight = layout.y + layout.height - textY - (layout.isNarrow ? 20 : 32);
    const slide = slides[currentSlide];
    const textLayout = fitSlide(ctx, slide, textWidth, maxTextHeight, layout.isNarrow);

    ctx.fillStyle = "rgba(255,255,255,0.95)";
    ctx.font = `${textLayout.fontSize}px Georgia, "Times New Roman", serif`;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";

    const freeSpace = Math.max(0, maxTextHeight - textLayout.textHeight);
    const rowBreathing = Math.min(
        layout.isNarrow ? 18 : 42,
        freeSpace / (slide.length + 1)
    );

    let rowY = textY + rowBreathing;

    textLayout.linesByParagraph.forEach((lines, paragraphIndex) => {

        lines.forEach((line, lineIndex) => {

            ctx.fillText(line, textX, rowY + lineIndex * textLayout.lineHeight);

        });

        rowY += lines.length * textLayout.lineHeight;

        if(paragraphIndex < slide.length - 1){

            rowY += textLayout.paragraphGap + rowBreathing;

        }

    });

}


function fitSlide(ctx, slide, maxWidth, maxHeight, isNarrow){

    const preferred = isNarrow ? 15 : Math.max(16, Math.min(21, State.w * 0.017));
    const minimum = isNarrow ? 10.5 : 13.5;

    for(let fontSize = preferred; fontSize >= minimum; fontSize -= 0.5){

        ctx.font = `${fontSize}px Georgia, "Times New Roman", serif`;

        const linesByParagraph = slide.map(paragraph => wrapText(ctx, paragraph, maxWidth));
        const lineHeight = Math.round(fontSize * (isNarrow ? 1.42 : 1.55));
        const paragraphGap = Math.round(lineHeight * 0.62);
        const textHeight =
            linesByParagraph.reduce((total, lines) => total + lines.length * lineHeight, 0) +
            paragraphGap * (slide.length - 1);

        if(textHeight <= maxHeight){

            return { fontSize, lineHeight, paragraphGap, linesByParagraph, textHeight };

        }

    }

    ctx.font = `${minimum}px Georgia, "Times New Roman", serif`;

    return {
        fontSize:minimum,
        lineHeight:Math.round(minimum * 1.35),
        paragraphGap:Math.round(minimum * 0.85),
        linesByParagraph:slide.map(paragraph => wrapText(ctx, paragraph, maxWidth)),
        textHeight:maxTextHeight
    };

}


function wrapText(ctx, text, maxWidth){

    const words = text.split(" ");
    const lines = [];
    let line = "";

    words.forEach(word => {

        const testLine = line ? `${line} ${word}` : word;

        if(line && ctx.measureText(testLine).width > maxWidth){

            lines.push(line);
            line = word;
            return;

        }

        line = testLine;

    });

    if(line){

        lines.push(line);

    }

    return lines;

}


function getTextAnimation(){

    if(transitionPhase === "idle"){

        return { opacity:1, offsetX:0 };

    }

    const eased = easeInOutCubic(transitionProgress);
    const travel = Math.min(110, State.w * 0.17);

    if(transitionPhase === "out"){

        return {
            opacity:1 - eased,
            offsetX:changeDirection * travel * eased
        };

    }

    return {
        opacity:eased,
        offsetX:-changeDirection * travel * (1 - eased)
    };

}


function drawBackground(ctx){

    ctx.fillStyle = "#020207";
    ctx.fillRect(0, 0, State.w, State.h);

    for(let i = 0; i < 90; i++){

        const x = (i * 137.37) % State.w;
        const y = (i * 83.21) % State.h;
        const radius = 0.4 + ((i * 17) % 10) / 10;

        ctx.globalAlpha = 0.12 + ((i * 13) % 25) / 100;
        ctx.fillStyle = "white";
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();

    }

    ctx.globalAlpha = 1;

}


function drawMotes(ctx){

    ctx.save();

    motes.forEach(mote=>{

        const x = mote.x*State.w + Math.sin(motesTime*mote.speed+mote.offset)*18;
        const y = ((mote.y*State.h - motesTime*mote.speed*6 + Math.cos(motesTime*mote.speed+mote.offset)*12) % State.h + State.h) % State.h;

        const alpha = 0.1 + Math.sin(motesTime*1.2+mote.offset)*0.05;

        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillStyle = "rgb(210,220,255)";
        ctx.beginPath();
        ctx.arc(x, y, mote.size, 0, Math.PI*2);
        ctx.fill();

    });

    ctx.restore();

}


function drawDecorativeStars(ctx, layout){

    const positions = [
        [0.09, 0.18], [0.91, 0.2], [0.08, 0.78],
        [0.93, 0.72], [0.52, 0.11], [0.51, 0.91]
    ];

    ctx.save();
    ctx.fillStyle = "white";

    positions.forEach(([x, y], index) => {

        ctx.globalAlpha = 0.18 + (index % 3) * 0.09;
        ctx.beginPath();
        ctx.arc(layout.x + layout.width * x, layout.y + layout.height * y, 1.1 + (index % 2) * 0.5, 0, Math.PI * 2);
        ctx.fill();

    });

    ctx.restore();

}


function roundRect(ctx, x, y, width, height, radius){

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


function easeInOutCubic(value){

    return value < 0.5
        ? 4 * value * value * value
        : 1 - Math.pow(-2 * value + 2, 3) / 2;

}


function createControls(){

    document.getElementById("letterControls")?.remove();
    document.getElementById("letterExit")?.remove();

    const controls = document.createElement("div");
    controls.id = "letterControls";

    const previous = createNavButton("letterPrevious", "previous", "Lectura anterior");
    const next = createNavButton("letterNext", "next", "Siguiente lectura");
    const progress = document.createElement("div");

    progress.id = "letterProgress";
    progress.className = "letter-progress";
    progress.setAttribute("aria-live", "polite");
    progress.innerHTML = `
        <span class="letter-progress__label">Fragmento</span>
        <span class="letter-progress__count"></span>
        <span class="letter-progress__track" aria-hidden="true"></span>
    `;

    const exit = document.createElement("button");
    exit.id = "letterExit";
    exit.type = "button";
    exit.setAttribute("aria-label", "Volver a la constelación");
    exit.innerHTML = `
        <svg class="letter-exit__icon" viewBox="0 0 48 48" fill="none" aria-hidden="true">
            <path d="M12 31 22 20l13 7" />
            <path d="M16 14h15" />
            <circle cx="12" cy="31" r="2.5" />
            <circle cx="22" cy="20" r="2.5" />
            <circle cx="35" cy="27" r="2.5" />
            <path d="m14 14 4-4 4 4" />
        </svg>
    `;

    controls.append(previous, progress, next);
    document.body.append(controls, exit);

    previous.addEventListener("click", () => startParagraphChange(-1));
    next.addEventListener("click", () => startParagraphChange(1));
    exit.addEventListener("click", returnToHub);

    updateControls();

}


function createNavButton(id, direction, label){

    const button = document.createElement("button");
    button.id = id;
    button.className = "letter-nav";
    button.type = "button";
    button.innerHTML = direction === "previous"
        ? `<svg class="letter-nav__icon" viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="m20 12-12 12 12 12" /><path d="M9 24h30" /></svg>`
        : `<svg class="letter-nav__icon" viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="m28 12 12 12-12 12" /><path d="M39 24H9" /></svg>`;
    button.setAttribute("aria-label", label);

    return button;

}


function startParagraphChange(direction){

    const nextSlide = currentSlide + direction;

    if(
        transitionPhase !== "idle" ||
        nextSlide < 0 ||
        nextSlide >= slides.length
    ){

        return;

    }

    changeDirection = direction;
    transitionPhase = "out";
    transitionProgress = 0;
    updateControls();

}


function updateControls(){

    const previous = document.getElementById("letterPrevious");
    const next = document.getElementById("letterNext");
    const count = document.querySelector("#letterProgress .letter-progress__count");
    const track = document.querySelector("#letterProgress .letter-progress__track");

    if(!previous || !next || !count || !track){

        return;

    }

    const isChanging = transitionPhase !== "idle";

    previous.disabled = currentSlide === 0 || isChanging;
    next.disabled = currentSlide === slides.length - 1 || isChanging;
    count.textContent = `${String(currentSlide + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;

    track.innerHTML = "";

    slides.forEach((_, index) => {

        const dot = document.createElement("span");
        dot.className = "letter-progress__dot";

        if(index < currentSlide){

            dot.classList.add("is-past");

        }

        if(index === currentSlide){

            dot.classList.add("is-current");

        }

        track.appendChild(dot);

    });

}


function handleKeydown(event){

    if(event.key === "ArrowLeft"){

        event.preventDefault();
        startParagraphChange(-1);

    }

    if(event.key === "ArrowRight" || event.key === " "){

        event.preventDefault();
        startParagraphChange(1);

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

    document.getElementById("letterControls")?.remove();
    document.getElementById("letterExit")?.remove();
    window.removeEventListener("keydown", handleKeydown);

    currentSlide = 0;
    transitionPhase = "idle";
    transitionProgress = 1;

}
