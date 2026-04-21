const path = require('path');
const express = require('express');
const executeCode = require('./execute');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '200kb' }));
app.use(express.static(path.join(__dirname, '..', 'frontend')));

app.post('/run', async (req, res) => {
  const { code, input } = req.body;

  if (typeof code !== 'string' || code.trim().length === 0) {
    return res.status(400).json({ success: false, output: '', error: 'No code provided.' });
  }

  try {
    const result = await executeCode(code, input || '');
    res.json(result);
  } catch (error) {
    res.status(500).json({ success: false, output: '', error: `Server error: ${error.message}` });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
