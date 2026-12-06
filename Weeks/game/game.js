// 1. Set up the game board, initialize characters
const character = {
    image: new Image(),
    x: 10,
    y: 450,
    velocityY: 0
}

let gravity = 9.81;

let canvas = document.querySelector("canvas");
canvas.width = 800;
canvas.height = 500;

let context = canvas.getContext("2d");

character.image.onload = function () {
    setInterval(update, 30);
}
character.image.src = "cat.webp";


// 2. Game Loop
// run the update function every 30 milliseconds
function update() {
    // reset game screen
    context.clearRect(0, 0, 800, 500);
    //redraw the character to a new position
    //update character position based on velocityY
    character.y += character.velocityY;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(character.image, character.x, character.y, 50, 50);
}


// 3. Helper functions
// detecting button presses
document.addEventListener("keydown", (e) => {
    if (e.code == "Space") {
        // then jump
        character.velocityY = -10;
        }
    })
    // detecting collinsions