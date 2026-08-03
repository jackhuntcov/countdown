const fs = require('fs');
let code = fs.readFileSync('js/script.js', 'utf8');

// Remove nodes rendering block
code = code.replace(/\/\/ Build Journey Progress Nodes[\s\S]*?track\.appendChild\(plane\);\n  \}/g, '}');

// Remove Journey Progress Logic inside updateApp
code = code.replace(/\/\/ Journey Progress Logic[\s\S]*?\/\/ Bottom Panel/g, '// Bottom Panel');

// Remove the panel-active manipulation
code = code.replace(/let panelActiveText = "Layover \/ Waiting";\n  if \(completedCount === 0 && !activeFlight\) panelActiveText = "Not Started";\n  \n  document.getElementById\('panel-active'\).textContent = activeFlight \? activeFlight.id : panelActiveText;\n  /g, '');

fs.writeFileSync('js/script.js', code);
