const fs = require('fs').promises;
const path = require('path');
const { spawn } = require('child_process');

const tempDir = path.join(__dirname, 'temp');
const compileTimeoutMs = 8000;
const runTimeoutMs = 3000;

async function execute(code, input) {
  await fs.mkdir(tempDir, { recursive: true });

  const sourcePath = path.join(tempDir, 'code.cpp');
  const executableName = process.platform === 'win32' ? 'code.exe' : 'code.out';
  const executablePath = path.join(tempDir, executableName);

  await fs.writeFile(sourcePath, code, 'utf8');

  const compileArgs = ['code.cpp', '-o', executableName];
  const compiler = spawn('g++', compileArgs, { cwd: tempDir });

  let compileStdout = '';
  let compileStderr = '';

  const compilePromise = new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      compiler.kill('SIGKILL');
      reject(new Error('Compilation timed out.'));
    }, compileTimeoutMs);

    compiler.stdout.on('data', (chunk) => {
      compileStdout += chunk.toString();
    });

    compiler.stderr.on('data', (chunk) => {
      compileStderr += chunk.toString();
    });

    compiler.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });

    compiler.on('close', (code) => {
      clearTimeout(timer);
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(compileStderr || `Compiler exited with code ${code}.`));
      }
    });
  });

  try {
    await compilePromise;
  } catch (compileError) {
    await cleanup([sourcePath, executablePath]);
    return {
      success: false,
      output: '',
      error: compileError.message.trim() || 'Compilation failed.',
    };
  }

  const runner = spawn(executablePath, [], { cwd: tempDir });
  let stdout = '';
  let stderr = '';

  const runPromise = new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      runner.kill('SIGKILL');
      reject(new Error('Execution timed out.'));
    }, runTimeoutMs);

    runner.stdout.on('data', (chunk) => {
      stdout += chunk.toString();
    });

    runner.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
    });

    runner.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });

    runner.on('close', (code) => {
      clearTimeout(timer);
      resolve(code);
    });
  });

  if (input) {
    runner.stdin.write(input);
  }
  runner.stdin.end();

  let exitCode;
  try {
    exitCode = await runPromise;
  } catch (runError) {
    await cleanup([sourcePath, executablePath]);
    return {
      success: false,
      output: stdout.trim(),
      error: runError.message.trim() || stderr.trim() || 'Runtime error.',
    };
  }

  await cleanup([sourcePath, executablePath]);

  return {
    success: exitCode === 0 && stderr.trim().length === 0,
    output: stdout.trim(),
    error: stderr.trim(),
  };
}

async function cleanup(paths) {
  for (const filePath of paths) {
    try {
      await fs.unlink(filePath);
    } catch (_) {
      // ignore cleanup errors
    }
  }
}

module.exports = execute;
