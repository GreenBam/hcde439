const BAUD_RATE = 9600;

let port, connectBtn;
let brightness = 0;
let direction = 0;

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

  let arr = str.trim().split(","); 
  let x = map(Number(arr[0]), 0, 1023, 0, windowWidth);
  let y = map(Number(arr[1]), 0, 1023, 0, windowHeight);

  let brightness = Math.abs(Math.round(map(x, 0, windowWidth, 0, 255 / 2)) + Math.floor(map(y, 0, windowHeight, 0, 255 / 2)) - direction);
  //brightness = constrain(val, 0, 255);

  // Draw the UI — background gets redder with brightness
  background(brightness, 0, 0);
  circle(x, y, 25);
  fill(255);
  port.write([Math.abs(brightness - direction)]);
  text("Brightness: " + brightness, windowWidth / 2, windowHeight / 2 - 40);
  text("Move the joystick left/right and up/down to change brightness", windowWidth / 2, windowHeight / 2 + 40);

}

function checkFlipButton() {

}

function onConnectButtonClicked() {
  if (direction == 0) {
    direction = 255;
  } else {
    direction = 0;
  }
}

// --- Serial helpers ---

function setupSerial() {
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