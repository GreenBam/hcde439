//sets baud rate - same as arduino
const BAUD_RATE = 9600;

//establish port and connectBtn variables for connecting arduino
let port, connectBtn;
//establish brightness variable - set to 0 by default;
let brightness = 0;

function setup() {
  setupSerial();
  createCanvas(windowWidth, windowHeight);

  textFont("system-ui", 24);
  textStyle(BOLD);
  textAlign(CENTER, CENTER);
}

function draw() {
  const portIsOpen = checkPort();
  if (!portIsOpen) return;

  // Read the Arduino's echo
  let str = port.readUntil("\n");
  if (str.length == 0) return; // If we didn't read anything, return.

  //splits the string sent by arduino by , into an array 
  let arr = str.trim().split(","); 
  //gets the x value from the array / from arduino (first value)
  let x = map(Number(arr[0]), 0, 1023, 0, windowWidth);
  //gets the y value from the array / from arduino (second value)
  let y = map(Number(arr[1]), 0, 1023, 0, windowHeight);
  //calculates the max distance possible between the mouse and ball/joystick value (values of window minus one since mouse max x and y are one less than max of width and height)
  let max_distance = Math.sqrt(Math.abs(windowWidth - 1), 2) + Math.sqrt(Math.abs(windowHeight - 1), 2);
  //calculate the distance between mouse and joystick/ball - uses pythagoras theorem to do so 
  let distance = Math.sqrt(Math.abs(x - mouseX), 2) + Math.sqrt(Math.abs(y - mouseY), 2);

  //let brightness =  Math.round(map(distance, 0, max_distance, 0, 255));
  //scales the distance to be within analog range but flipped as the closer (value to 0) is a brighter (to 255) and farther is dimmer (to 0)
  let brightness =  Math.abs(Math.round(map(distance, 0, max_distance, 0, 255)) - 255);
  //let brightness = Math.round(map(x, 0, windowWidth, 0, 255 / 2)) + Math.floor(map(y, 0, windowHeight, 0, 255 / 2));
  //brightness = constrain(val, 0, 255);

  //Colors background - more red as the brightness goes up
  background(brightness, 0, 0);
  //draws the circle - diameter of 5 
  circle(x, y, 10);
  //text is white
  fill(255);
  //write the brightness to the serial / arduino
  port.write([brightness]);
  //writes the brightness to the website centered on the screen
  text("Brightness: " + brightness, windowWidth / 2, windowHeight / 2 - 40);
  //text("x" + x + "y" + y, windowWidth / 2, windowHeight / 2 - 60);

  //writes the distance rounded to two decimal spaces between the mouse location and the ball below the brightness
  text("distance " + distance.toFixed(2), windowWidth / 2, windowHeight / 2 - 80);
  //writes our statement of how to change brightness on web page slightly betlow the distance statement
  text("Move mouse or joystick closer to each other raise the brightness ", windowWidth / 2, windowHeight / 2 + 40);
  //text("mousex " + mouseX + "mousey " + mouseY, windowWidth / 2, windowHeight / 2 + 60);


}

// --- Serial helpers ---

//function to help set up serial connection
function setupSerial() {
  //
  port = createSerial();

  let usedPorts = usedSerialPorts();
  if (usedPorts.length > 0) {
    port.open(usedPorts[0], BAUD_RATE);
  }

  connectBtn = createButton("Connect to Arduino");
  connectBtn.position(5, 5);
  connectBtn.mouseClicked(onConnectButtonClicked);
}

function checkPort() {
  if (!port.opened()) {
    connectBtn.html("Connect to Arduino");
    background("gray");
    return false;
  } else {
    connectBtn.html("Disconnect");
    return true;
  }
}

function onConnectButtonClicked() {
  if (!port.opened()) {
    port.open(BAUD_RATE);
  } else {
    port.close();
  }
}