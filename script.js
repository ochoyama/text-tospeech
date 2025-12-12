const textInput = document.getElementById('textInput');
const speakBtn = document.getElementById('speakBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resumeBtn = document.getElementById('resumeBtn');
const stopBtn = document.getElementById('stopBtn');
const status = document.getElementById('status');
const voiceSelect = document.getElementById('voiceSelect');
const rateControl = document.getElementById('rateControl');
const rateValue = document.getElementById('rateValue');

let utterance;
let isSpeaking = false;
let voices = [];

function updateStatus(message, isError = false) {
  status.textContent = message;
  status.className = isError ? "error" : "";
}

// Load voices into dropdown
function populateVoices() {
  voices = speechSynthesis.getVoices();
  voiceSelect.innerHTML = '';
  voices.forEach((voice, index) => {
    const option = document.createElement('option');
    option.value = index;
    option.textContent = `${voice.name} (${voice.lang})`;
    voiceSelect.appendChild(option);
  });
}

speechSynthesis.onvoiceschanged = populateVoices;
populateVoices();

// Update rate display
rateControl.addEventListener('input', () => {
  rateValue.textContent = rateControl.value;
});

speakBtn.addEventListener('click', () => {
  const text = textInput.value.trim();
  if (!text) {
    updateStatus("Please enter some text.", true);
    return;
  }

  // Cancel any ongoing speech before starting new one
  if (speechSynthesis.speaking || speechSynthesis.paused) {
    speechSynthesis.cancel();
  }

  utterance = new SpeechSynthesisUtterance(text);

  // Apply selected voice
  const selectedIndex = voiceSelect.value;
  if (voices[selectedIndex]) {
    utterance.voice = voices[selectedIndex];
  }

  // Apply selected speed
  utterance.rate = parseFloat(rateControl.value);

  updateStatus("Speaking...");
  speechSynthesis.speak(utterance);
  isSpeaking = true;

  utterance.onend = () => {
    updateStatus("Finished");
    isSpeaking = false;
  };

  utterance.onerror = () => {
    updateStatus("An error occurred while speaking.", true);
    isSpeaking = false;
  };
});

pauseBtn.addEventListener('click', () => {
  if (isSpeaking && !speechSynthesis.paused) {
    speechSynthesis.pause();
    updateStatus("Paused");
  } else {
    updateStatus("Nothing to pause.", true);
  }
});

resumeBtn.addEventListener('click', () => {
  if (isSpeaking && speechSynthesis.paused) {
    speechSynthesis.resume();
    updateStatus("Speaking...");
  } else {
    updateStatus("Nothing to resume.", true);
  }
});

stopBtn.addEventListener('click', () => {
  if (isSpeaking) {
    speechSynthesis.cancel();
    updateStatus("Stopped");
    isSpeaking = false;
  } else {
    updateStatus("Nothing to stop.", true);
  }
});
