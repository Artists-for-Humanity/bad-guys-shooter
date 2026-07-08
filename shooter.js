        document.addEventListener("DOMContentLoaded", () => {
            // Get DOM Elements
            const spaceship = document.getElementById('spaceship');
            const grid = document.getElementById('grid');
            const enemy = document.getElementById('bossenemy1');
            
            const gridWidth = 900;
            const shipWidth = 70; // Matches your CSS setup

            // Boss Enemy Setup & Custom Boundary Math
            const enemyWidth = 320;        // Matches boss CSS container width
            const visualEnemyWidth = 230;  // Real visual width of the off-center boss graphics
            let enemySpeed = 2;            // Speed per frame (positive = right, negative = left)

            // Centering calculation using the visual offset (230px instead of 320px)
            let enemyX = (gridWidth / 2) - (visualEnemyWidth / 2); 
            let enemyY = 20; // Near top of the play screen

            // Initial Position for the Boss
            if (enemy) {
                enemy.style.left = enemyX + 'px';
                enemy.style.top = enemyY + 'px';
            }
            
            // Starting Ship Position (Centered horizontally, sitting near the bottom)
            let shipX = (gridWidth / 2) - (shipWidth / 2); 
            let shipY = 475; 

            // Apply starting positions for player
            spaceship.style.left = shipX + 'px';
            spaceship.style.top = shipY + 'px';

            // Track which keys are currently being held down
            const keysPressed = {
                ArrowLeft: false,
                ArrowRight: false,
                a: false,
                d: false,
                ' ': false // Spacebar
            };

            // Bullet configuration
            const bullets = [];
            let lastShotTime = 0;
            const fireCooldown = 500; // 500 Millisecond delay between shots
            const bulletSpeed = 5;     // 5 Pixels per frame update

            // Listen for keydown (Capture keys even with pointer-events: none)
            window.addEventListener('keydown', (e) => {
                const key = e.key === ' ' ? ' ' : e.key;
                if (key in keysPressed) {
                    keysPressed[key] = true;
                    // Prevent page scrolling with Spacebar or Arrow Keys
                    if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
                        e.preventDefault();
                    }
                }
            });

            // Listen for keyup
            window.addEventListener('keyup', (e) => {
                const key = e.key === ' ' ? ' ' : e.key;
                if (key in keysPressed) {
                    keysPressed[key] = false;
                }
            });

            // Bullet firing logic
            function fireBullet() {
                const now = Date.now();
                if (now - lastShotTime < fireCooldown) return;

                lastShotTime = now;

                // Create a new bullet element
                const bulletElement = document.createElement('div');
                bulletElement.className = 'bullet';

                // Center the 10px wide laser exactly on the 70px wide ship:
                // (70 / 2) - (10 / 2) = 35 - 5 = 30px offset
                const bulletX = shipX + (shipWidth / 2) - 5; 
                const bulletY = shipY - 60; // Position bullet right at the tip of the ship

                // Apply initial position values
                bulletElement.style.left = bulletX + 'px';
                bulletElement.style.top = bulletY + 'px';

                // Append the bullet inside our game grid
                grid.appendChild(bulletElement);

                // Add to active bullets array
                bullets.push({
                    element: bulletElement,
                    x: bulletX,
                    y: bulletY
                });
            }

            // The Game Loop
            function gameLoop() {
                // --- PLAYER SHIP MOVEMENT ---
                if (keysPressed.ArrowLeft || keysPressed.a) {
                    shipX -= 3.5;
                }
                if (keysPressed.ArrowRight || keysPressed.d) {
                    shipX += 3.5;
                }

                // Player Ship Boundary Checks
                if (shipX < 0) {
                    shipX = 0;
                }
                if (shipX > gridWidth - shipWidth) {
                    shipX = gridWidth - shipWidth;
                }
                spaceship.style.left = shipX + 'px';

                // --- BOSS ENEMY MOVEMENT & PATROL LOOP ---
                if (enemy) {
                    enemyX += enemySpeed;

                    // Bound checks taking the off-center visual artwork (230px) into account
                    if (enemyX + visualEnemyWidth > gridWidth) {
                        enemyX = gridWidth - visualEnemyWidth;
                        enemySpeed = -enemySpeed; // Patrolling: Reverse to move left
                        
                        // NOTE: If you want the boss to strictly STOP at the border, use this line instead:
                        // enemySpeed = 0;
                    } else if (enemyX < 0) {
                        enemyX = 0;
                        enemySpeed = -enemySpeed; // Patrolling: Reverse to move right
                    }

                    // Render updated boss coordinates
                    enemy.style.left = enemyX + 'px';
                }

                // --- WEAPONS FIRE CHECK ---
                if (keysPressed[' ']) {
                    fireBullet();
                }

                // --- BULLET UPDATES & CLEANUP ---
                for (let i = bullets.length - 1; i >= 0; i--) {
                    const bullet = bullets[i];
                    
                    // Move laser upward
                    bullet.y -= bulletSpeed;
                    bullet.element.style.top = bullet.y + 'px';

                    // If laser leaves the play area
                    if (bullet.y < -60) {
                        bullet.element.remove();
                        bullets.splice(i, 1);
                    }
                }

                requestAnimationFrame(gameLoop);
            }

            // Launch Game Loop
            requestAnimationFrame(gameLoop);
        });

        // Disable Context Menu
        document.addEventListener('contextmenu', function (event) {
            event.preventDefault();
            return false;
        });