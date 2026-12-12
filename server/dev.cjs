const path = require('node:path');
const { spawn } = require('node:child_process');
const net = require('node:net');

const projectRoot = path.resolve(__dirname, '..');
const angularCli = require.resolve('@angular/cli/bin/ng.js');
const children = [];
let shuttingDown = false;

function stopAll(exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) {
    if (child.exitCode === null) child.kill();
  }
  process.exitCode = exitCode;
}

function start(label, script, args = []) {
  console.log(`\n[${label}] starting...`);
  const child = spawn(process.execPath, [script, ...args], {
    cwd: projectRoot,
    stdio: 'inherit',
    env: process.env,
  });
  children.push(child);
  child.on('error', (error) => {
    console.error(`[${label}] ${error.message}`);
    stopAll(1);
  });
  child.on('exit', (code) => {
    if (!shuttingDown) {
      console.error(`[${label}] stopped unexpectedly.`);
      stopAll(code || 1);
    }
  });
}

function isPortInUse(port) {
  return new Promise((resolve) => {
    const socket = net.createConnection({ host: 'localhost', port });
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('error', () => resolve(false));
  });
}

process.once('SIGINT', () => stopAll(0));
process.once('SIGTERM', () => stopAll(0));

async function run() {
  if (await isPortInUse(3000)) {
    console.log('\n[API] port 3000 is already serving; reusing it.');
  } else {
    start('API', path.join(__dirname, 'index.cjs'));
  }

  if (await isPortInUse(4200)) {
    console.log('\n[Angular] port 4200 is already serving; refresh http://localhost:4200/.');
  } else {
    start('Angular', angularCli, ['serve', '--open']);
  }
}

run().catch((error) => {
  console.error(error);
  stopAll(1);
});
