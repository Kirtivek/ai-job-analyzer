import { spawn } from "node:child_process";

const commands = [
  {
    name: "server",
    command: "node",
    args: ["server/index.js"],
  },
  {
    name: "client",
    command: "npm",
    args: ["--prefix", "client", "run", "dev", "--", "--host", "127.0.0.1", "--port", "5173"],
  },
];

const children = commands.map(({ name, command, args }) => {
  const child = spawn(command, args, {
    cwd: process.cwd(),
    env: process.env,
    stdio: ["inherit", "pipe", "pipe"],
  });

  child.stdout.on("data", (data) => {
    process.stdout.write(`[${name}] ${data}`);
  });

  child.stderr.on("data", (data) => {
    process.stderr.write(`[${name}] ${data}`);
  });

  child.on("exit", (code, signal) => {
    if (signal) {
      return;
    }

    if (code !== 0) {
      console.error(`[${name}] exited with code ${code}`);
      shutdown(code);
    }
  });

  return child;
});

function shutdown(code = 0) {
  for (const child of children) {
    if (!child.killed) {
      child.kill("SIGTERM");
    }
  }

  process.exit(code);
}

process.on("SIGINT", () => shutdown());
process.on("SIGTERM", () => shutdown());

console.log("Starting Why Was I Rejected? AI Analyzer");
console.log("Frontend: http://localhost:5173");
console.log("Backend:  http://localhost:8000");
