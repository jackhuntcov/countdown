// SVG Icons Sprite String
const svgSprite = `
<svg xmlns="http://www.w3.org/2000/svg" style="display: none;">
  <symbol id="icon-plane" viewBox="0 0 24 24">
    <path fill="currentColor" d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>
  </symbol>
  <symbol id="icon-lounge" viewBox="0 0 24 24">
    <path fill="currentColor" d="M2 2v20h20V2H2zm18 18H4V4h16v16zm-7-9.5c0-1.38-1.12-2.5-2.5-2.5S8 9.12 8 10.5 9.12 13 10.5 13s2.5-1.12 2.5-2.5zM11.5 15h-2c-1.93 0-3.5 1.57-3.5 3.5V19h9v-.5c0-1.93-1.57-3.5-3.5-3.5z"/>
  </symbol>
  <symbol id="icon-check" viewBox="0 0 24 24">
    <path fill="currentColor" d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
  </symbol>
</svg>
`;

document.getElementById('svg-sprite-container').innerHTML = svgSprite;

// Configuration
const config = {
  flights: [
    {
      id: "SQ222",
      depCode: "SYD", depCity: "Sydney",
      arrCode: "SIN", arrCity: "Singapore",
      depTimeUTC: "2026-12-21T05:10:00Z",
      arrTimeUTC: "2026-12-21T13:20:00Z",
      depDisplay: { date: "21 Dec", time: "16:10 AEDT" },
      arrDisplay: { date: "21 Dec", time: "21:20 SGT" }
    },
    {
      id: "SQ306",
      depCode: "SIN", depCity: "Singapore",
      arrCode: "LHR", arrCity: "London Heathrow",
      depTimeUTC: "2026-12-21T17:10:00Z",
      arrTimeUTC: "2026-12-22T07:40:00Z",
      depDisplay: { date: "22 Dec", time: "01:10 SGT" },
      arrDisplay: { date: "22 Dec", time: "07:40 GMT" }
    },
    {
      id: "SQ319",
      depCode: "LHR", depCity: "London Heathrow",
      arrCode: "SIN", arrCity: "Singapore",
      depTimeUTC: "2027-01-05T20:35:00Z",
      arrTimeUTC: "2027-01-06T09:40:00Z",
      depDisplay: { date: "5 Jan", time: "20:35 GMT" },
      arrDisplay: { date: "6 Jan", time: "17:40 SGT (+1)" }
    },
    {
      id: "SQ221",
      depCode: "SIN", depCity: "Singapore",
      arrCode: "SYD", arrCity: "Sydney",
      depTimeUTC: "2027-01-06T12:40:00Z",
      arrTimeUTC: "2027-01-06T20:40:00Z",
      depDisplay: { date: "6 Jan", time: "20:40 SGT" },
      arrDisplay: { date: "7 Jan", time: "07:40 AEDT (+1)" }
    }
  ]
};

// Utilities for Clock Clocks
function updateClocks() {
  const now = new Date();
  
  const lonTime = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', hour: '2-digit', minute: '2-digit', hour12: false }).format(now);
  const sinTime = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Singapore', hour: '2-digit', minute: '2-digit', hour12: false }).format(now);
  const sydTime = new Intl.DateTimeFormat('en-GB', { timeZone: 'Australia/Sydney', hour: '2-digit', minute: '2-digit', hour12: false }).format(now);
  
  document.getElementById('clock-lon').textContent = lonTime;
  document.getElementById('clock-sin').textContent = sinTime;
  document.getElementById('clock-syd').textContent = sydTime;
}

// Split Flap Logic
class SplitFlap {
  constructor(element) {
    this.el = element;
    this.value = '0';
    this.render();
  }
  
  render() {
    this.el.innerHTML = `
      <div class="flap-top"><span>${this.value}</span></div>
      <div class="flap-bottom"><span>${this.value}</span></div>
    `;
  }
  
  update(newValue) {
    if (this.value === newValue) return;
    
    const top = this.el.querySelector('.flap-top');
    const bottom = this.el.querySelector('.flap-bottom');
    const oldValue = this.value;
    
    // Set static elements to new value immediately so they are revealed
    top.innerHTML = `<span>${newValue}</span>`;
    
    // The top flap that flips down shows the OLD value
    const flipTop = document.createElement('div');
    flipTop.className = 'flap-top flap-anim-top';
    flipTop.innerHTML = `<span>${oldValue}</span>`;
    
    // The bottom flap that flips down shows the NEW value
    const flipBottom = document.createElement('div');
    flipBottom.className = 'flap-bottom flap-anim-bottom';
    flipBottom.innerHTML = `<span>${newValue}</span>`;
    
    this.el.appendChild(flipTop);
    this.el.appendChild(flipBottom);
    
    setTimeout(() => {
      bottom.innerHTML = `<span>${newValue}</span>`;
      if (this.el.contains(flipTop)) this.el.removeChild(flipTop);
      if (this.el.contains(flipBottom)) this.el.removeChild(flipBottom);
    }, 600);
    
    this.value = newValue;
  }
}

// State
let flapInstances = {}; // mapping id -> SplitFlap[]
let celebrationTriggered = false;

function pad(num) {
  return num.toString().padStart(2, '0');
}

// Generate UI
function buildUI() {
  const board = document.getElementById('departures-board');
  
  config.flights.forEach((flight, idx) => {
    // Add flight card
    const card = document.createElement('div');
    card.className = 'flight-card';
    card.id = `card-${flight.id}`;
    
    card.innerHTML = `
      <div class="card-header">
        <div class="airline-info">
          <img src="assets/singapore-airlines.svg" class="airline-logo" alt="SQ">
          <span class="flight-number">${flight.id}</span>
        </div>
        <div class="flight-status" id="status-${flight.id}">SCHEDULED</div>
      </div>
      
      <div class="route-details">
        <div class="route-point dep">
          <span class="airport-code">${flight.depCode}</span>
          <span class="city-name">${flight.depCity}</span>
        </div>
        <div class="flight-path">
          <svg><use href="#icon-plane"></use></svg>
        </div>
        <div class="route-point arr">
          <span class="airport-code">${flight.arrCode}</span>
          <span class="city-name">${flight.arrCity}</span>
        </div>
      </div>
      
      <div class="time-details">
        <div class="time-block dep">
          <span class="time-label">Departure</span>
          <span class="time-value">${flight.depDisplay.time}</span>
          <span class="date-value">${flight.depDisplay.date}</span>
        </div>
        <div class="time-block arr">
          <span class="time-label">Arrival</span>
          <span class="time-value">${flight.arrDisplay.time}</span>
          <span class="date-value">${flight.arrDisplay.date}</span>
        </div>
      </div>
      
      <div class="countdown-container" id="countdown-box-${flight.id}">
        <span class="countdown-label" id="countdown-label-${flight.id}">Time to Departure</span>
        <div class="split-flap-group">
          <div class="flap-unit"><div class="flap-digits"><div class="flap" id="d0-${flight.id}"></div><div class="flap" id="d1-${flight.id}"></div><div class="flap" id="d2-${flight.id}"></div></div><span class="flap-unit-label">DAYS</span></div>
          <div class="flap-unit"><div class="flap-digits"><div class="flap" id="h1-${flight.id}"></div><div class="flap" id="h2-${flight.id}"></div></div><span class="flap-unit-label">HRS</span></div>
          <div class="flap-unit"><div class="flap-digits"><div class="flap" id="m1-${flight.id}"></div><div class="flap" id="m2-${flight.id}"></div></div><span class="flap-unit-label">MIN</span></div>
          <div class="flap-unit"><div class="flap-digits"><div class="flap" id="s1-${flight.id}"></div><div class="flap" id="s2-${flight.id}"></div></div><span class="flap-unit-label">SEC</span></div>
        </div>
      </div>
    `;
    
    board.appendChild(card);
    
    // Init flaps
    flapInstances[flight.id] = {
      d0: new SplitFlap(card.querySelector(`#d0-${flight.id}`)),
      d1: new SplitFlap(card.querySelector(`#d1-${flight.id}`)),
      d2: new SplitFlap(card.querySelector(`#d2-${flight.id}`)),
      h1: new SplitFlap(card.querySelector(`#h1-${flight.id}`)),
      h2: new SplitFlap(card.querySelector(`#h2-${flight.id}`)),
      m1: new SplitFlap(card.querySelector(`#m1-${flight.id}`)),
      m2: new SplitFlap(card.querySelector(`#m2-${flight.id}`)),
      s1: new SplitFlap(card.querySelector(`#s1-${flight.id}`)),
      s2: new SplitFlap(card.querySelector(`#s2-${flight.id}`))
    };
    
    // Add Layover card after SQ222
    if (idx === 0) {
      const layover = document.createElement('div');
      layover.className = 'layover-card';
      layover.innerHTML = `
        <svg><use href="#icon-lounge"></use></svg>
        <span class="layover-title">Connection</span>
        <span class="layover-airport">Singapore Changi</span>
        <span class="layover-duration">3h 50m</span>
      `;
      board.appendChild(layover);
    }
    
    // Add Layover card after SQ319
    if (idx === 2) {
      const layover = document.createElement('div');
      layover.className = 'layover-card';
      layover.innerHTML = `
        <svg><use href="#icon-lounge"></use></svg>
        <span class="layover-title">Connection</span>
        <span class="layover-airport">Singapore Changi</span>
        <span class="layover-duration">3h 00m</span>
      `;
      board.appendChild(layover);
    }
    

  });

  }

// Update Loop
function updateApp() {
  updateClocks();
  const now = new Date();
  // const now = new Date("2026-12-21T18:00:00Z"); // testing
  
  let completedCount = 0;
  let activeFlight = null;
  let nextFlight = null;
  
  // Flight logic
  config.flights.forEach((flight, idx) => {
    const depTime = new Date(flight.depTimeUTC);
    const arrTime = new Date(flight.arrTimeUTC);
    
    const statusEl = document.getElementById(`status-${flight.id}`);
    const cardEl = document.getElementById(`card-${flight.id}`);
    const labelEl = document.getElementById(`countdown-label-${flight.id}`);
    const boxEl = document.getElementById(`countdown-box-${flight.id}`);
    
    cardEl.classList.remove('active');
    
    let status = "";
    let diff = 0;
    
    if (now < depTime) {
      status = "SCHEDULED";
      cardEl.style.setProperty('--status-color', 'var(--status-scheduled)');
      diff = depTime - now;
      labelEl.textContent = "Time to Departure";
      if (!nextFlight) nextFlight = flight;
    } else if (now >= depTime && now < arrTime) {
      // If within 45 mins of departure, it's DEPARTED
      const isJustDeparted = (now - depTime) < (45 * 60 * 1000);
      status = isJustDeparted ? "DEPARTED" : "IN FLIGHT";
      cardEl.style.setProperty('--status-color', isJustDeparted ? 'var(--status-departed)' : 'var(--status-cyan)');
      cardEl.classList.add('active');
      diff = arrTime - now;
      labelEl.textContent = "Time to Arrival";
      activeFlight = flight;
    } else {
      // If within 45 mins of arrival, it's ARRIVED, otherwise COMPLETED
      const isJustArrived = (now - arrTime) < (45 * 60 * 1000);
      status = isJustArrived ? "ARRIVED" : "COMPLETED";
      cardEl.style.setProperty('--status-color', isJustArrived ? 'var(--status-arrived)' : 'var(--status-completed)');
      completedCount++;
      boxEl.innerHTML = `<div class="completed-message"><svg width="24" height="24"><use href="#icon-check"></use></svg> Arrived</div>`;
    }
    
    statusEl.textContent = status;
    
    // Update flaps if not completed
    if (status !== "COMPLETED" && flapInstances[flight.id]) {
      const d = Math.floor(diff / (1000 * 60 * 60 * 24));
      const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const m = Math.floor((diff / 1000 / 60) % 60);
      const s = Math.floor((diff / 1000) % 60);
      
      const dStr = d.toString().padStart(3, '0'); 
      const hStr = pad(h); const mStr = pad(m); const sStr = pad(s);
      
      const f = flapInstances[flight.id];
      f.d0.update(dStr[0]); f.d1.update(dStr[1]); f.d2.update(dStr[2]);
      f.h1.update(hStr[0]); f.h2.update(hStr[1]);
      f.m1.update(mStr[0]); f.m2.update(mStr[1]);
      f.s1.update(sStr[0]); f.s2.update(sStr[1]);
    }
  });
  
  // Bottom Panel
  document.getElementById('panel-next').textContent = nextFlight ? nextFlight.id : "None";
  document.getElementById('panel-completed').textContent = `${completedCount}/4`;
  document.getElementById('panel-target').textContent = activeFlight ? "Arrival" : (nextFlight ? "Departure" : "Finished");
  
  const overallPercent = ((completedCount / 4) * 100).toFixed(1);
  document.getElementById('panel-percent').textContent = `${Math.min(overallPercent, 100)}%`;
  
  // Celebration
  if (completedCount === 4 && !celebrationTriggered) {
    celebrationTriggered = true;
    setTimeout(() => {
      const overlay = document.getElementById('celebration-overlay');
      overlay.classList.add('active');
      
      // Add soft golden particles
      for (let i = 0; i < 50; i++) {
        const p = document.createElement('div');
        p.style.position = 'absolute';
        p.style.width = `${Math.random() * 6 + 2}px`;
        p.style.height = p.style.width;
        p.style.background = Math.random() > 0.5 ? '#cfab7a' : '#fff';
        p.style.borderRadius = '50%';
        p.style.opacity = Math.random() * 0.8;
        p.style.left = `${Math.random() * 100}%`;
        p.style.top = `-10%`;
        p.style.animation = `confettiFall ${2 + Math.random() * 4}s ease-in forwards ${Math.random() * 2}s`;
        overlay.appendChild(p);
      }
    }, 2000); // Wait 2 seconds after last arrival
  }
}

// Init
buildUI();
setInterval(updateApp, 1000);
updateApp();

// Particle background and aircrafts
const bgParticles = document.getElementById('bg-particles');
for (let i = 0; i < 15; i++) {
  const p = document.createElement('div');
  p.style.position = 'absolute';
  p.style.width = '3px';
  p.style.height = '3px';
  p.style.background = Math.random() > 0.5 ? '#ff9f0a' : '#64d2ff'; // amber or cyan beacons
  p.style.borderRadius = '50%';
  p.style.left = `${Math.random() * 100}%`;
  p.style.top = `${Math.random() * 100}%`;
  p.style.animation = `blink ${2 + Math.random() * 3}s ease-in-out infinite alternate`;
  bgParticles.appendChild(p);
}

// Tiny aircrafts crossing
for (let i = 0; i < 2; i++) {
  const a = document.createElement('div');
  a.innerHTML = `<svg width="16" height="16" style="transform: rotate(45deg); opacity: 0.1;"><use href="#icon-plane"></use></svg>`;
  a.style.position = 'absolute';
  a.style.left = '-10%';
  a.style.top = `${20 + Math.random() * 60}%`;
  a.style.color = '#fff';
  a.style.animation = `flyAcross ${40 + i*20}s linear infinite ${i*10}s`;
  bgParticles.appendChild(a);
}

const style = document.createElement('style');
style.innerHTML = `
  @keyframes blink {
    0% { opacity: 0.1; box-shadow: 0 0 0 transparent; }
    100% { opacity: 0.8; box-shadow: 0 0 8px currentColor; }
  }
  @keyframes flyAcross {
    0% { transform: translateX(0) translateY(0); }
    100% { transform: translateX(120vw) translateY(-20vh); }
  }
  @keyframes confettiFall {
    0% { transform: translateY(0) rotate(0); opacity: 0; }
    10% { opacity: 1; }
    100% { transform: translateY(120vh) rotate(360deg); opacity: 0; }
  }
`;
document.head.appendChild(style);
