const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const uploadPhoto = document.getElementById("upload-photo");

const sizeSelect = document.getElementById("size");
const frameSelect = document.getElementById("frame");
const filterSelect = document.getElementById("filter");

const SHOTS = 4;
const DELAY = 2500; // 2.5s between shots

let userImage = null;

// Start camera
navigator.mediaDevices.getUserMedia({ video: true })
  .then(stream => video.srcObject = stream)
  .catch(err => console.log("Camera access denied", err));

// Upload photo
uploadPhoto.addEventListener('change', e => {
  const file = e.target.files[0];
  if(!file) return;
  const img = new Image();
  img.src = URL.createObjectURL(file);
  img.onload = () => userImage = img;
});

// Countdown helper
function countdown(seconds) {
  return new Promise(resolve => {
    let count = seconds;
    const interval = setInterval(() => {
      document.getElementById('booth-ui').innerHTML = `<h1>${count}</h1>`;
      count--;
      if(count < 0) {
        clearInterval(interval);
        resolve();
      }
    }, 1000);
  });
}

// Set canvas for print size
function setCanvasSize() {
  if(sizeSelect.value === "strip") {
    canvas.width = 600;  // corresponds to 2 inches @ 300dpi = 600px
    canvas.height = 1800; // 6 inches
  } else {
    canvas.width = 1200; // 4 inches
    canvas.height = 1800; // 6 inches
  }
}

// Draw one shot
function drawShot(i) {
  const h = canvas.height / SHOTS;
  ctx.filter = "none";
  if(userImage){
    ctx.drawImage(userImage, 0, i*h, canvas.width, h);
  } else {
    ctx.drawImage(video, 0, i*h, canvas.width, h);
  }

  // Apply Lightroom filter overlay
  const filter = filterSelect.value;
  if(filter !== "none"){
    const overlay = new Image();
    overlay.src = `filters/${filter}.png`;
    overlay.onload = () => ctx.drawImage(overlay, 0, i*h, canvas.width, h);
  }
}

// Start photo sequence
document.getElementById("start").onclick = async () => {
  setCanvasSize();
  ctx.clearRect(0,0,canvas.width, canvas.height);
  await countdown(3);

  for(let i=0; i<SHOTS; i++){
    drawShot(i);
    await new Promise(r=>setTimeout(r, DELAY));
  }

  // Draw frame overlay
  const frame = new Image();
  const size = sizeSelect.value;
  const variant = frameSelect.value;
  frame.src = `frames/${size}-${variant}.png`;
  frame.onload = () => ctx.drawImage(frame, 0, 0, canvas.width, canvas.height);

  // Reset UI text
  document.getElementById('booth-ui').innerHTML = `<h1>My Vintage Photobooth</h1><p>Get your strip in style!</p>`;
};

// Download
document.getElementById("download").onclick = () => {
  const a = document.createElement("a");
  a.download = "photobooth.png";
  a.href = canvas.toDataURL("image/png");
  a.click();
};

// Print
document.getElementById("print").onclick = () => {
  const img = canvas.toDataURL("image/png");
  const w = window.open("");
  w.document.write(`<img src="${img}" style="width:100%">`);
  w.print();
};
