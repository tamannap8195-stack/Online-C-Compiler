# Online C++ Code Compiler (HackerRank Lite)

A lightweight web app that lets you write, compile, and run C++ code in the browser.

## Features

- Write C++ code in a simple browser editor
- Provide custom stdin input
- Compile and run code on the server
- View program output and compilation/runtime errors
- Responsive dark-themed UI with Tailwind CSS

## Project Structure

```
/project-root
├── /frontend
│    ├── index.html
│    ├── script.js
│    └── style (Tailwind CDN)
│
├── /backend
│    ├── server.js
│    ├── execute.js
│    └── temp/ (store code files)
│
├── package.json
└── README.md
```

## Setup

1. Install dependencies:

```bash
npm install
```

2. Start the backend server:

```bash
npm start
```

3. Open your browser and navigate to:

```
http://localhost:3000
```

## How it works

- The frontend sends the C++ source code and stdin input to the backend via `/run`.
- The backend writes the code to `backend/temp/code.cpp`.
- It compiles the code with `g++`.
- If compilation succeeds, it executes the produced binary with the provided input.
- The backend returns `stdout`, `stderr`, and a success status.

## Limitations

- This is a prototype, not production-grade.
- It relies on `g++` being installed and available in the server environment.
- There is a basic runtime timeout to avoid long-running code.
- No sandboxing beyond temp file isolation.

## Notes

- On Windows, the backend emits a `.exe` binary.
- On macOS/Linux, it produces a standard executable.
