document.addEventListener("DOMContentLoaded", () => {
    const character = document.getElementById('char2d');
    const platgrid = document.getElementById('platformgridcontainer');

    const platgridWidth = 900;
    const charWidth = 95;

    let charX = (platgridWidth / 2) - (charWidth / 2);
    let charY = 495;

    character.style.left = charX + 'px';
    character.style.top = charY + 'px';

    const keysPressed = {
    ArrowLeft: false,
    ArrowRight: false,
    a: false,
    d: false,
    ' ': false
    };

window.addEventListener('keydown', (e) => {
        const key = e.key === ' ' ? ' ' : e.key;
        if (key in keysPressed) {
            keysPressed[key] = true;
            if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
                e.preventDefault();
            }
        }
});
    window.addEventListener('keyup', (e) => {
        const key = e.key === ' ' ? ' ' : e.key;
        if (key in keysPressed) {
            keysPressed[key] = false;
        }
    });

    function gameLoop() {

        if (keysPressed.ArrowLeft || keysPressed.a) {
            charX -= 3.5;
            character.style.transform = 'scaleX(1)';
        }
        if (keysPressed.ArrowRight || keysPressed.d) {
            charX += 3.5;
            character.style.transform = 'scaleX(-1)';
        }

        if (charX < 0) {
            charX = 0;
        }
        if (charX > platgridWidth - charWidth) {
            charX = platgridWidth - charWidth;
        }
        character.style.left = charX + 'px';
        requestAnimationFrame(gameLoop);
    } // end of gameloop func

    requestAnimationFrame(gameLoop);
});