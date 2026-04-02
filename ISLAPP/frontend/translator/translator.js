const video = document.getElementById("webcam");
const canvas = document.getElementById("overlay");
const ctx = canvas.getContext("2d");
const startBtn = document.getElementById("start-btn");
const stopBtn = document.getElementById("stop-btn");
const predictionText = document.getElementById("prediction-text");
const confidenceText = document.getElementById("confidence-text");

let stream = null;
let intervalId = null;
const API_URL = "http://127.0.0.1:5000/predict";

// Smoothing queue for predictions
const RECENT_PREDICTIONS_LIMIT = 5;
let predictionQueue = [];

// Start webcam
async function startWebcam() {
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
    video.srcObject = stream;
    // Set actual canvas resolution to match video
    canvas.width = 640;
    canvas.height = 480;

    startBtn.style.display = "none";
    stopBtn.style.display = "inline-block";
    
    // Start capturing frames
    intervalId = setInterval(captureAndSend, 300);
  } catch (err) {
    console.error("Error accessing webcam:", err);
    alert("Please allow webcam access to use the translator.");
  }
}

// Stop webcam
function stopWebcam() {
  if (stream) {
    stream.getTracks().forEach(track => track.stop());
  }
  clearInterval(intervalId);
  video.srcObject = null;
  
  startBtn.style.display = "inline-block";
  stopBtn.style.display = "none";
  ctx.clearRect(0, 0, canvas.width, canvas.height); // clear overlay
  predictionText.textContent = "-";
  confidenceText.textContent = "0.00";
  predictionQueue = [];
}

// MediaPipe hand connections definition for drawing green lines
const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4], // thumb
  [0, 5], [5, 6], [6, 7], [7, 8], // index
  [5, 9], [9, 10], [10, 11], [11, 12], // middle
  [9, 13], [13, 14], [14, 15], [15, 16], // ring
  [13, 17], [0, 17], [17, 18], [18, 19], [19, 20] // pinky and palm
];

function drawLandmarks(landmarks) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!landmarks || landmarks.length === 0) return;

  // Draw lines
  ctx.strokeStyle = "#00FF00"; // Green lines
  ctx.lineWidth = 2;

  for (const connection of HAND_CONNECTIONS) {
    const p1 = landmarks[connection[0]];
    const p2 = landmarks[connection[1]];

    ctx.beginPath();
    ctx.moveTo(p1.x * canvas.width, p1.y * canvas.height);
    ctx.lineTo(p2.x * canvas.width, p2.y * canvas.height);
    ctx.stroke();
  }

  // Draw points
  ctx.fillStyle = "#FF0000"; // Red dots
  for (const point of landmarks) {
    ctx.beginPath();
    ctx.arc(point.x * canvas.width, point.y * canvas.height, 4, 0, 2 * Math.PI);
    ctx.fill();
  }
}

function updatePredictionDisplay(prediction, confidence) {
  if (prediction === "None" || !prediction) {
    predictionText.textContent = "-";
    return;
  }

  // Add to smoothing queue
  predictionQueue.push(prediction);
  if (predictionQueue.length > RECENT_PREDICTIONS_LIMIT) {
    predictionQueue.shift();
  }

  // Find most frequent prediction in queue
  const frequency = {};
  let maxFreq = 0;
  let smoothedPrediction = prediction;

  for (let pred of predictionQueue) {
    frequency[pred] = (frequency[pred] || 0) + 1;
    if (frequency[pred] > maxFreq) {
      maxFreq = frequency[pred];
      smoothedPrediction = pred;
    }
  }

  predictionText.textContent = smoothedPrediction;
  confidenceText.textContent = parseFloat(confidence).toFixed(2);
}

// Capture frame and send
async function captureAndSend() {
  if (!stream) return;

  // Draw video frame to an off-screen canvas to extract image data
  const offCanvas = document.createElement("canvas");
  offCanvas.width = canvas.width;
  offCanvas.height = canvas.height;
  const offCtx = offCanvas.getContext("2d");
  offCtx.drawImage(video, 0, 0, offCanvas.width, offCanvas.height);
  
  // Get base64 image
  const base64Image = offCanvas.toDataURL("image/jpeg", 0.7);

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ image: base64Image })
    });

    if (response.ok) {
      const data = await response.json();
      
      // Draw landmarks
      drawLandmarks(data.landmarks);

      // Update prediction text
      updatePredictionDisplay(data.prediction, data.confidence);
    }
  } catch (error) {
    console.error("Error communicating with backend:", error);
  }
}

startBtn.addEventListener("click", startWebcam);
stopBtn.addEventListener("click", stopWebcam);
