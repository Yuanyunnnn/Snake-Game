// Declare Global Variables
var s;
var scl = 20;
var food;
playfield = 400; // Adjusted playfield size to 400x400
var startButton;
var storyButton;
var font;
let showStory = true;
let bg;
let gif_createImg;
let gif_createImg1;
let song;
let song1;

function preload() {
  bg = loadImage('assets/bgn.jpg');
  gif_createImg = createImg('assets/gif.gif');
  gif_createImg.hide();
  gif_createImg1 = createImg('assets/gif2.gif');
  gif_createImg1.hide();
  song1 = loadSound('assets/crunch.mp3', loaded1);
  song = loadSound('assets/song1.mp3',loaded, function() {
    console.log("Song loaded successfully!");
  }, function() {
    console.log("Song loading failed!");
  });
}

function loaded1() {
  song1.setVolume(0.5); // Set the volume to 0.5 (50% of maximum volume)
}

function loaded() {
  song.setVolume(0.2); // Set the volume to 0.5 (50% of maximum volume)
}

// p5js Setup function - required
function setup() {
  createCanvas(playfield, 440); // Adjusted canvas height to accommodate the scoreboard
  font = loadFont("assets/font.otf");
  song.play();
  setTimeout(function () {
    showStory = false;
    bg = loadImage('assets/bgn.jpg');
    background(bg);
    gif_createImg.position(width/2, height/2+40);
    gif_createImg.size(200,200)
    gif_createImg.show();
    gif_createImg1.position(width/2-225, height/2+65);
    gif_createImg1.size(200,200)
    gif_createImg1.show();
    createStartScreen();
  }, 1); // 10 seconds delay (10000 milliseconds)
  
  // Create the start button
  startButton = createButton("Start Game");
  startButton.position(width / 2 - 50, height / 2+100);
  startButton.size(100, 50);
  startButton.style("font-family", "font");
  startButton.style("background-color", "#e6dfc1");
  startButton.style("color", "black");
  startButton.mousePressed(startGame);

  storyButton = createButton("Once upon a time, in a pixelated world,\n a brave little snake embarked on a journey filled with trials\n and challenges As it slithered through the obstacles, it never\n lost hope, for it believed that every twist and turn held the promise of a brighter \ntomorrow With each victory and defeat, the  snake taught us \nthat hope is the guiding light that leads us \ntowards success, no matter the odds");
  storyButton.position(50,50);
  storyButton.size(300, 200);
  storyButton.style("background-color", "#afedbd");
  storyButton.style("font-family", "font");

  // Initialize snake and food objects, but the game starts in paused state
  s = new Snake();
  frameRate(7); // Reduced frameRate to slow down the snake
  pickLocation();
  noLoop();
}

// Start the game when the button is clicked
function startGame() {
  background(bg);
  s.gameOver = false;
  gif_createImg.position(width/2, height/2);
  startButton.style("display", "none");
  startButton.style("font-family", "font, Georgia");
  storyButton.style("display", "none");
  storyButton.style("font-family", "font, Georgia");
  song.play();
  loop(); // Start the game loop
}

// p5js Draw function - required
function draw() {
  background(bg);
  if (s.gameOver) {
    // Display the start button and reset the game if it's over
    startButton.style("display", "block");
    storyButton.style("display", "block");
    s.reset();
    noLoop(); // Pause the game loop
    return;
  }

  scoreboard();
  if (s.eat(food)) {
    pickLocation();
  }
  s.death();
  s.update();
  s.show();
  gif_createImg.hide();
  gif_createImg1.hide();
  fill(255, 0, 100);
  rect(food.x, food.y, scl, scl);
}

// Pick a location for food to appear
function pickLocation() {
  gif_createImg.hide();
  gif_createImg1.hide();
  var cols = floor(playfield / scl);
  var rows = floor(playfield / scl);
  food = createVector(floor(random(cols)), floor(random(rows)));
  food.mult(scl);

  // Check the food isn't appearing inside the tail
  for (var i = 0; i < s.tail.length; i++) {
    var pos = s.tail[i];
    var d = dist(food.x, food.y, pos.x, pos.y);
    if (d < 1) {
      pickLocation();
    }
  }
}

// scoreboard
function scoreboard() {
  fill(0);
  rect(0, 400, 400, 40);
  fill(255);
  textFont("font");
  textSize(18);
  text("Score: ", 10, 425);
  text("Highscore: ", 250, 425); // Adjusted position for Highscore
  text(s.score, 70, 425);
  text(s.highscore, 340, 425); // Adjusted position for Highscore
}

// CONTROLS function
function keyPressed() {
  if (keyCode === UP_ARROW) {
    s.dir(0, -1);
  } else if (keyCode === DOWN_ARROW) {
    s.dir(0, 1);
  } else if (keyCode === RIGHT_ARROW) {
    s.dir(1, 0);
  } else if (keyCode === LEFT_ARROW) {
    s.dir(-1, 0);
  }
}

// SNAKE OBJECT
function Snake() {
  this.x = 0;
  this.y = 0;
  this.xspeed = 1;
  this.yspeed = 0;
  this.total = 0;
  this.tail = [];
  this.score = 1;
  this.highscore = 1;
  this.gameOver = true; // Game starts as not playing

  this.dir = function (x, y) {
    this.xspeed = x;
    this.yspeed = y;
  };

  this.eat = function (pos) {
    var d = dist(this.x, this.y, pos.x, pos.y);
    if (d < 1) {
      song1.play();
      this.total++;
      this.score++;
      text(this.score, 70, 425);
      if (this.score > this.highscore) {
        this.highscore = this.score;
      }
      text(this.highscore, 340, 425);
      return true;
    } else {
      return false;
    }
  };

  this.death = function () {
    for (var i = 0; i < this.tail.length; i++) {
      var pos = this.tail[i];
      var d = dist(this.x, this.y, pos.x, pos.y);
      if (d < 1) {
        this.total = 0;
        this.score = 0;
        this.tail = [];
        this.gameOver = true; // Set the game over flag
      }
    }
  };

  this.update = function () {
    if (this.total === this.tail.length) {
      for (var i = 0; i < this.tail.length - 1; i++) {
        this.tail[i] = this.tail[i + 1];
      }
    }
    this.tail[this.total - 1] = createVector(this.x, this.y);

    this.x = this.x + this.xspeed * scl;
    this.y = this.y + this.yspeed * scl;

    this.x = constrain(this.x, 0, playfield - scl);
    this.y = constrain(this.y, 0, playfield - scl);
  };

  this.show = function () {
    fill(255);
    for (var i = 0; i < this.tail.length; i++) {
      rect(this.tail[i].x, this.tail[i].y, scl, scl);
    }

    rect(this.x, this.y, scl, scl);
  };

  // Reset the game state
  this.reset = function () {
    this.x = 0;
    this.y = 0;
    this.xspeed = 1;
    this.yspeed = 0;
    this.total = 0;
    this.tail = [];
    this.score = 1;
    this.gameOver = false;
  };
}
