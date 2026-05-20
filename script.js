// Lógica de Diapositivas
let currentSlide = 1;

function goToSlide(slideNumber) {
    document.querySelectorAll('.slide').forEach(s => s.classList.remove('active'));
    document.getElementById(`slide-${slideNumber}`).classList.add('active');
    currentSlide = slideNumber;
}

// Truco de emergencia: ENTER para saltar
document.addEventListener('keydown', (e) => { if (e.key === 'Enter') goToSlide(2); });

// ==========================================
// MOTOR DEL MINI-JUEGO
// ==========================================
const player = document.getElementById('player');
const sprite = document.getElementById('sprite');
const collectibles = document.querySelectorAll('.collectible');
const door = document.getElementById('door');
const gameContainer = document.getElementById('game-container');

// Variables de físicas
let pX = 20;            
let pY = 30;            
let pVy = 0;            
let isJumping = false;  
let pScale = 1;         
let facing = 1; // 1 es derecha, -1 es izquierda
let keys = {};          

document.addEventListener('keydown', (e) => { 
    keys[e.key] = true; 
    if(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
});
document.addEventListener('keyup', (e) => { keys[e.key] = false; });

function gameLoop() {
    if (currentSlide === 1) {
        // 1. Gravedad
        pVy -= 0.8; 
        pY += pVy;
        
        if (pY <= 30) {
            pY = 30;
            pVy = 0;
            isJumping = false;
        }

        // 2. Movimiento Lateral y Colisiones con Barreras
        let newPx = pX;
        if (keys['ArrowRight']) { newPx += 7; facing = 1; }
        if (keys['ArrowLeft']) { newPx -= 7; facing = -1; }
        
        // Girar visualmente al Astronauta
        sprite.style.setProperty('--facing', facing);

        // Lógica de colisión sólida contra las barreras láser
        let playerWidth = 45 * pScale; // Ancho aproximado
        document.querySelectorAll('.barrier:not(.open)').forEach(barrier => {
            let bx = parseInt(barrier.style.left);
            
            // Si nos movemos a la derecha y chocamos contra la pared
            if (pX + playerWidth <= bx && newPx + playerWidth > bx) {
                newPx = bx - playerWidth; 
            }
            // Si nos movemos a la izquierda y chocamos contra la pared
            if (pX >= bx + 8 && newPx < bx + 8) {
                newPx = bx + 8; 
            }
        });

        // Aplicamos la posición final X
        pX = newPx;

        // 3. Salto
        if ((keys['ArrowUp'] || keys[' ']) && !isJumping) {
            pVy = 16; 
            isJumping = true;
        }

        // 4. Límites de la pantalla principal
        if (pX < 0) pX = 0;
        if (pX > gameContainer.offsetWidth - playerWidth) pX = gameContainer.offsetWidth - playerWidth;

        // Renderizado
        player.style.left = pX + 'px';
        player.style.bottom = pY + 'px';
        player.style.transform = `scale(${pScale})`;

        // 5. Agarrar palabras clave
        let rectP = player.getBoundingClientRect();
        
        collectibles.forEach(coin => {
            if (!coin.classList.contains('collected')) {
                let rectC = coin.getBoundingClientRect();
                if (rectP.left < rectC.right && rectP.right > rectC.left && rectP.top < rectC.bottom && rectP.bottom > rectC.top) {
                    
                    coin.classList.add('collected');
                    
                    // El astronauta CRECE al absorber el valor (+15%)
                    pScale += 0.15; 
                    
                    // DESBLOQUEA LA BARRERA LÁSER CORRESPONDIENTE
                    let barrierId = coin.getAttribute('data-unlocks');
                    if(barrierId) {
                        document.getElementById(barrierId).classList.add('open');
                    }
                }
            }
        });

        // 6. Llegar a la Puerta (Pasa a la siguiente diapositiva)
        let rectDoor = door.getBoundingClientRect();
        if (rectP.left < rectDoor.right && rectP.right > rectDoor.left && rectP.top < rectDoor.bottom && rectP.bottom > rectDoor.top) {
            keys['ArrowRight'] = false;
            keys['ArrowUp'] = false;
            goToSlide(2);
        }
    }
    
    requestAnimationFrame(gameLoop);
}

// Iniciar el motor
requestAnimationFrame(gameLoop);