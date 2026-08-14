/*
    Controles compartidos para escenas con
    un <audio>/<video> de fondo: botón salir,
    play/pausa, tiempo y barra de progreso
    con búsqueda (seek).

    Usado por music.js e illustration.js.
*/

const exitId = "giftExit";
const controlsId = "playerControls";


export function createPlayerControls(media, { onExit }){


    function mount(){

        document.getElementById(exitId)?.remove();
        document.getElementById(controlsId)?.remove();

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
        exit.addEventListener("click", onExit);

        const controls = document.createElement("div");
        controls.id = controlsId;

        const play = document.createElement("button");
        play.id = "playerPlay";
        play.className = "player-play";
        play.type = "button";
        play.setAttribute("aria-label", "Reproducir o pausar");
        play.addEventListener("click", togglePlay);

        const info = document.createElement("div");
        info.className = "player-info";
        info.innerHTML = `
            <span class="player-info__time" id="playerTime">00:00 / 00:00</span>
            <span class="player-track" id="playerTrack">
                <span class="player-track__fill" id="playerFill"></span>
                <span class="player-track__thumb" id="playerThumb"></span>
            </span>
        `;

        const volume = document.createElement("div");
        volume.className = "player-volume";
        volume.innerHTML = `
            <button type="button" class="player-volume__btn" id="playerMute" aria-label="Silenciar"></button>
            <input type="range" class="player-volume__slider" id="playerVolume" min="0" max="1" step="0.01" value="${media.volume}" aria-label="Volumen">
        `;

        controls.append(play, info, volume);
        document.body.append(exit, controls);

        document.getElementById("playerTrack").addEventListener("pointerdown", startDrag);
        document.getElementById("playerMute").addEventListener("click", toggleMute);
        document.getElementById("playerVolume").addEventListener("input", event=>{

            media.volume = Number(event.target.value);
            media.muted = media.volume === 0;
            updateVolumeIcon();

        });

        updatePlayIcon();
        updateVolumeIcon();

    }


    function toggleMute(){

        media.muted = !media.muted;
        updateVolumeIcon();

    }


    function updateVolumeIcon(){

        const button = document.getElementById("playerMute");
        const slider = document.getElementById("playerVolume");

        if(!button || !slider){

            return;

        }

        const muted = media.muted || media.volume === 0;

        slider.value = media.muted ? 0 : media.volume;

        button.innerHTML = muted
            ? `<svg class="player-volume__icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 5V4L8 9H4z"/><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg>`
            : `<svg class="player-volume__icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 5V4L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/><path d="M19 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none" opacity=".6"/></svg>`;

    }


    function togglePlay(){

        if(media.paused){

            media.play().catch(()=>{});

        }
        else{

            media.pause();

        }

        updatePlayIcon();

    }


    function setFromClientX(clientX){

        const track = document.getElementById("playerTrack");

        if(!track || !media.duration){

            return;

        }

        const rect = track.getBoundingClientRect();
        const ratio = (clientX-rect.left)/rect.width;

        media.currentTime = Math.max(0, Math.min(1, ratio)) * media.duration;

    }


    function startDrag(event){

        event.preventDefault();

        setFromClientX(event.clientX);

        window.addEventListener("pointermove", onDrag);
        window.addEventListener("pointerup", stopDrag);

    }


    function onDrag(event){

        setFromClientX(event.clientX);

    }


    function stopDrag(){

        window.removeEventListener("pointermove", onDrag);
        window.removeEventListener("pointerup", stopDrag);

    }


    function updatePlayIcon(){

        const button = document.getElementById("playerPlay");

        if(!button){

            return;

        }

        const playing = !media.paused && !media.ended;

        button.classList.toggle("is-playing", playing);

        button.innerHTML = playing
            ? `<svg class="player-play__icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="5" height="16" rx="1"/><rect x="14" y="4" width="5" height="16" rx="1"/></svg>`
            : `<svg class="player-play__icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4l15 8-15 8V4z"/></svg>`;

    }


    function update(){

        const time = document.getElementById("playerTime");
        const fill = document.getElementById("playerFill");
        const thumb = document.getElementById("playerThumb");

        if(!time || !fill){

            return;

        }

        const duration = media.duration || 0;
        const current = media.currentTime || 0;
        const pct = duration ? (current/duration)*100 : 0;

        time.textContent = `${formatTime(current)} / ${formatTime(duration)}`;
        fill.style.width = `${pct}%`;

        if(thumb){

            thumb.style.left = `${pct}%`;

        }

        updatePlayIcon();
        updateVolumeIcon();

    }


    function unmount(){

        document.getElementById(exitId)?.remove();
        document.getElementById(controlsId)?.remove();

        stopDrag();

    }


    return { mount, update, unmount, togglePlay };

}


function formatTime(seconds){

    if(!isFinite(seconds) || seconds < 0){

        return "00:00";

    }

    const m = Math.floor(seconds/60);
    const s = Math.floor(seconds%60);

    return `${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`;

}
