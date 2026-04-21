const codeEditor = document.getElementById('codeEditor');
const inputArea = document.getElementById('inputArea');
const outputBox = document.getElementById('outputBox');
const runButton = document.getElementById('runButton');
const clearButton = document.getElementById('clearButton');
const statusBadge = document.getElementById('statusBadge');
const timeLabel = document.getElementById('timeLabel');

const defaultCode = `#include <bits/stdc++.h>
using namespace std;

int main() {
    string input;
    getline(cin, input);

    if (input.empty()) {
        cout << "Hello from C++!" << "\n";
    } else {
        cout << "Received input: " << input << "\n";
    }

    return 0;
}
`;

codeEditor.value = defaultCode;

function setStatus(text, colorClass) {
  statusBadge.textContent = text;
  statusBadge.className = `rounded-full px-3 py-1 text-xs uppercase tracking-[0.2em] ${colorClass}`;
}

function renderMessage(output, error) {
  if (!output && !error) {
    outputBox.innerHTML = '<p class="text-slate-500">No output produced.</p>';
    return;
  }

  const outputHtml = output ? `<div class="mb-4 rounded-2xl bg-slate-950/90 p-4 text-slate-200"><div class="mb-2 text-xs uppercase tracking-[0.18em] text-emerald-300">Output</div><pre class="whitespace-pre-wrap break-words text-sm">${escapeHtml(output)}</pre></div>` : '';
  const errorHtml = error ? `<div class="rounded-2xl bg-slate-950/90 p-4 text-rose-300"><div class="mb-2 text-xs uppercase tracking-[0.18em] text-rose-400">Error</div><pre class="whitespace-pre-wrap break-words text-sm">${escapeHtml(error)}</pre></div>` : '';

  outputBox.innerHTML = `${outputHtml}${errorHtml}`;
}

function escapeHtml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

async function runCode() {
  const code = codeEditor.value.trim();
  const input = inputArea.value;

  if (!code) {
    renderMessage('', 'Please add C++ code before running.');
    setStatus('Error', 'bg-rose-500 text-slate-950');
    return;
  }

  setStatus('Running…', 'bg-amber-500 text-slate-950');
  outputBox.innerHTML = '<p class="text-slate-400">Compiling and executing code…</p>';
  timeLabel.textContent = 'Execution time: running';
  runButton.disabled = true;
  clearButton.disabled = true;

  const start = performance.now();

  try {
    const response = await fetch('/run', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ code, input }),
    });

    const data = await response.json();
    const duration = Math.round(performance.now() - start);
    timeLabel.textContent = `Execution time: ${duration} ms`;

    if (response.ok) {
      renderMessage(data.output, data.error);
      setStatus(data.success ? 'Success' : 'Failed', data.success ? 'bg-emerald-500 text-slate-950' : 'bg-rose-500 text-slate-950');
    } else {
      renderMessage('', data.error || 'Unexpected server error');
      setStatus('Error', 'bg-rose-500 text-slate-950');
    }
  } catch (error) {
    timeLabel.textContent = 'Execution time: failed';
    renderMessage('', error.message || 'Unable to reach the backend.');
    setStatus('Error', 'bg-rose-500 text-slate-950');
  } finally {
    runButton.disabled = false;
    clearButton.disabled = false;
  }
}

function clearInputs() {
  inputArea.value = '';
  outputBox.innerHTML = '<p class="text-slate-500">Output cleared. Ready for new execution.</p>';
  timeLabel.textContent = 'Execution time: --';
  setStatus('Ready', 'bg-slate-800 text-slate-400');
}

runButton.addEventListener('click', runCode);
clearButton.addEventListener('click', clearInputs);
