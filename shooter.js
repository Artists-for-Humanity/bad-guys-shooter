   document.addEventListener("DOMContentLoaded", () => {
            // Get DOM Elements
            const spaceship = document.getElementById('spaceship');
            const grid = document.getElementById('grid');
            const enemy = document.getElementById('bossenemy1');
            
            const gridWidth = 900;
            const shipWidth = 70; // Matches your CSS setup

            // ==========================================
            // EXACT HITBOX SPECIFICATIONS & OFFSET MATH
            // ==========================================
            const bossHitboxLeftOffset = 20;  // 20px offset from the left edge of 320x320px box
            const bossHitboxTopOffset = 50;   // 50px offset from the top edge of 320x320px box
            const bossHitboxWidth = 195;      // Width of the actual hitbox
            const bossHitboxHeight = 190;     // Height of the actual hitbox

            const visualEnemyWidth = bossHitboxLeftOffset + bossHitboxWidth; // Total width to right visual edge (215px)
            const visualEnemyCenter = bossHitboxLeftOffset + (bossHitboxWidth / 2); // Exact horizontal center of the graphic (117.5px)

            let enemySpeed = 6; // Speed per frame (positive = right, negative = left)

            // Centering calculation using the visual offset to center the graphics instead of container
            let enemyX = (gridWidth / 2) - visualEnemyCenter; 
            let enemyY = 20; // Near top of the play screen

            // Initial Position for the Boss
            if (enemy) {
                enemy.style.left = enemyX + 'px';
                enemy.style.top = enemyY + 'px';
                
                // CRITICAL: Set transform origin dynamically to the visual center of the boss graphics
                // This prevents the boss from "teleporting" or shifting coordinates when flipped!
                enemy.style.transformOrigin = `${visualEnemyCenter}px center`;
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

            // Bulletproof utility to read gamepad button presses across multiple browsers
            function isButtonPressed(btn) {
                if (!btn) return false;
                if (typeof btn === 'object') {
                    return btn.pressed;
                }
                return btn === 1.0;
            }

            // Safe utility to fetch gamepads without raising Permissions-Policy iframe exceptions
            function getActiveGamepad() {
                try {
                    const getGamepadsFn = navigator.getGamepads || navigator.webkitGetGamepads;
                    if (!getGamepadsFn) return null;
                    
                    // Bind to navigator object context to avoid "Illegal Invocation" errors
                    const gamepads = getGamepadsFn.call(navigator);
                    if (!gamepads) return null;

                    for (let i = 0; i < gamepads.length; i++) {
                        if (gamepads[i] && gamepads[i].connected) {
                            return gamepads[i];
                        }
                    }
                } catch (e) {
                    // Fail silently if browser security permissions block gamepad detection inside iframe sandbox
                }
                return null;
            }

            // The Game Loop
            function gameLoop() {
                // Determine base movement speed and direction
                let moveAmount = 0;
                if (keysPressed.ArrowLeft || keysPressed.a) {
                    moveAmount -= 3.5;
                }
                if (keysPressed.ArrowRight || keysPressed.d) {
                    moveAmount += 3.5;
                }

                let fire = keysPressed[' '];

                // --- CONTROLLER (GAMEPAD) INPUT POLLING ---
                const gamepad = getActiveGamepad();

                if (gamepad) {
                    // Left stick horizontal axis (Axis 0) with a 0.2 deadzone to prevent drift
                    const axisX = gamepad.axes && gamepad.axes[0];
                    const deadzone = 0.2;
                    
                    if (axisX !== undefined && Math.abs(axisX) > deadzone) {
                        // ADVANCED ANALOG MOVEMENT: Tilt analog stick slightly to glide slowly, 
                        // push fully to move at the maximum speed threshold (3.5px per frame).
                        moveAmount = axisX * 3.5;
                    }

                    if (gamepad.buttons) {
                        // Support D-Pad Left (Button 14) and D-Pad Right (Button 15) digital overrides
                        if (isButtonPressed(gamepad.buttons[14])) moveAmount = -3.5;
                        if (isButtonPressed(gamepad.buttons[15])) moveAmount = 3.5;

                        // Fire buttons: A/Cross (0), RT/Right Trigger (7), RB/Right Bumper (5), or X/Square (2)
                        if (isButtonPressed(gamepad.buttons[7]) ||
                            isButtonPressed(gamepad.buttons[5])) {
                            fire = true;
                        }
                    }
                }

                // --- PLAYER SHIP MOVEMENT EXECUTION ---
                shipX += moveAmount;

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

                    // Bound checks taking the off-center visual artwork (215px right edge) into account
                    if (enemyX + visualEnemyWidth > gridWidth) {
                        enemyX = gridWidth - visualEnemyWidth;
                        enemySpeed = -enemySpeed; // Patrolling: Reverse to move left
                    } else if (enemyX + bossHitboxLeftOffset < 0) {
                        // Keeps the visual left edge from clipping off the left wall
                        enemyX = -bossHitboxLeftOffset;
                        enemySpeed = -enemySpeed; // Patrolling: Reverse to move right
                    }

                    // --- FLIP THE BOSS TO FACE MOVEMENT DIRECTION ---
                    if (enemySpeed > 0) {
                        enemy.style.transform = 'scaleX(1)';  // Normal facing (Right)
                    } else if (enemySpeed < 0) {
                        enemy.style.transform = 'scaleX(-1)'; // Flipped facing (Left)
                    }

                    // Render updated boss coordinates
                    enemy.style.left = enemyX + 'px';
                }

                // --- WEAPONS FIRE CHECK ---
                if (fire) {
                    fireBullet();
                }

                // --- BULLET UPDATES, COLLISION DETECTION & CLEANUP ---
                for (let i = bullets.length - 1; i >= 0; i--) {
                    const bullet = bullets[i];
                    
                    // Move laser upward
                    bullet.y -= bulletSpeed;
                    bullet.element.style.top = bullet.y + 'px';

                    // COLLISION DETECTION: Check if bullet hit the Boss
                    if (enemy) {
                        const bulletWidth = 10;
                        const bulletHeight = 60;
                        
                        // Map absolute screen positions to the precise boss hitbox dimensions
                        const bossLeft = enemyX + bossHitboxLeftOffset;
                        const bossRight = bossLeft + bossHitboxWidth;
                        const bossTop = enemyY + bossHitboxTopOffset;
                        const bossBottom = bossTop + bossHitboxHeight;

                        // Check Axis-Aligned Bounding Box (AABB) Overlap between bullet and hitbox
                        if (
                            bullet.x + bulletWidth >= bossLeft &&
                            bullet.x <= bossRight &&
                            bullet.y <= bossBottom &&
                            bullet.y + bulletHeight >= bossTop
                        ) {
                            // Hit registered! Remove the bullet from DOM
                            bullet.element.remove();
                            // Splice from active bullets tracking array
                            bullets.splice(i, 1);
                            // Skip subsequent bounds check for this destroyed bullet
                            continue;
                        }
                    }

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