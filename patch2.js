const fs = require('fs');
let code = fs.readFileSync('js/script.js', 'utf8');

// Remove the node-building loop
code = code.replace(/\/\/ Build Journey Progress Nodes[\s\S]*?track\.appendChild\(plane\);\n/g, '');

// Update the second layover card to show up!
const oldLayover = `    // Add Layover card after SQ222
    if (idx === 0) {
      const layover = document.createElement('div');
      layover.className = 'layover-card';
      layover.innerHTML = \`
        <svg><use href="#icon-lounge"></use></svg>
        <span class="layover-title">Connection</span>
        <span class="layover-airport">Singapore Changi</span>
        <span class="layover-duration">3h 50m</span>
      \`;
      board.appendChild(layover);
    }`;

const newLayover = `    // Add Layover card after SQ222
    if (idx === 0) {
      const layover = document.createElement('div');
      layover.className = 'layover-card';
      layover.innerHTML = \`
        <svg><use href="#icon-lounge"></use></svg>
        <span class="layover-title">Connection</span>
        <span class="layover-airport">Singapore Changi</span>
        <span class="layover-duration">3h 50m</span>
      \`;
      board.appendChild(layover);
    }
    
    // Add Layover card after SQ319
    if (idx === 2) {
      const layover = document.createElement('div');
      layover.className = 'layover-card';
      layover.innerHTML = \`
        <svg><use href="#icon-lounge"></use></svg>
        <span class="layover-title">Connection</span>
        <span class="layover-airport">Singapore Changi</span>
        <span class="layover-duration">3h 00m</span>
      \`;
      board.appendChild(layover);
    }`;

code = code.replace(oldLayover, newLayover);

// Wait, I had a grid-space filler added at idx === 2.
// Let's remove it if I am adding a layover there instead, otherwise the layout is weird.
code = code.replace(/    if \(idx === 2\) \{\n       const space = document.createElement\('div'\);\n       space.className = 'grid-space';\n       board.appendChild\(space\);\n    \}/g, '');

fs.writeFileSync('js/script.js', code);
