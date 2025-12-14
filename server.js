const express = require('express');
const multer = require('multer');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const cors = require('cors');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.static('.'));
app.use(express.json());

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: './uploads/',
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ storage: storage });

// Create uploads directory if it doesn't exist
if (!fs.existsSync('./uploads')) {
  fs.mkdirSync('./uploads');
}

// Routes
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Upload and compile endpoint
app.post('/compile', upload.single('cfile'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const inputFile = req.file.path;
  const outputFile = path.join('./uploads', path.basename(req.file.filename, '.c') + '.asm');

  // Run the compiler
  const compiler = spawn('./simple_compiler.exe', [inputFile, outputFile]);

  let stdout = '';
  let stderr = '';

  compiler.stdout.on('data', (data) => {
    stdout += data.toString();
  });

  compiler.stderr.on('data', (data) => {
    stderr += data.toString();
  });

  compiler.on('close', (code) => {
    if (code !== 0) {
      return res.status(500).json({ error: 'Compilation failed', stderr });
    }

    // Read the generated assembly file
    fs.readFile(outputFile, 'utf8', (err, data) => {
      if (err) {
        return res.status(500).json({ error: 'Failed to read assembly file' });
      }

      res.json({
        assemblyCode: data,
        assemblyFile: outputFile,
        debugOutput: stdout
      });
    });
  });
});

// Decompile endpoint
app.post('/decompile', upload.single('asmfile'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const inputFile = req.file.path;
  const outputFile = path.join('./uploads', path.basename(req.file.filename, '.asm') + '_decompiled.c');

  // Run the decompiler
  const decompiler = spawn('./simple_decompiler.exe', [inputFile, outputFile]);

  let stdout = '';
  let stderr = '';

  decompiler.stdout.on('data', (data) => {
    stdout += data.toString();
  });

  decompiler.stderr.on('data', (data) => {
    stderr += data.toString();
  });

  decompiler.on('close', (code) => {
    if (code !== 0) {
      return res.status(500).json({ error: 'Decompilation failed', stderr });
    }

    // Read the generated C file
    fs.readFile(outputFile, 'utf8', (err, data) => {
      if (err) {
        return res.status(500).json({ error: 'Failed to read decompiled file' });
      }

      res.json({
        decompiledCode: data,
        decompiledFile: outputFile,
        debugOutput: stdout
      });
    });
  });
});

// Direct compile endpoint (for when we have the code as text)
app.post('/compile-text', (req, res) => {
  const { code } = req.body;
  
  if (!code) {
    return res.status(400).json({ error: 'No code provided' });
  }

  // Create temporary files
  const timestamp = Date.now();
  const inputFile = path.join('./uploads', `temp_${timestamp}.c`);
  const outputFile = path.join('./uploads', `temp_${timestamp}.asm`);

  // Write the C code to a temporary file
  fs.writeFile(inputFile, code, (err) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to write temporary file' });
    }

    // Run the compiler
    const compiler = spawn('./simple_compiler.exe', [inputFile, outputFile]);

    let stdout = '';
    let stderr = '';

    compiler.stdout.on('data', (data) => {
      stdout += data.toString();
    });

    compiler.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    compiler.on('close', (code) => {
      // Clean up input file
      fs.unlink(inputFile, () => {});

      if (code !== 0) {
        return res.status(500).json({ error: 'Compilation failed', stderr });
      }

      // Read the generated assembly file
      fs.readFile(outputFile, 'utf8', (err, data) => {
        if (err) {
          return res.status(500).json({ error: 'Failed to read assembly file' });
        }

        res.json({
          assemblyCode: data,
          debugOutput: stdout
        });
      });
    });
  });
});

// Direct decompile endpoint (for when we have the assembly as text)
app.post('/decompile-text', (req, res) => {
  const { assembly } = req.body;
  
  if (!assembly) {
    return res.status(400).json({ error: 'No assembly provided' });
  }

  // Create temporary files
  const timestamp = Date.now();
  const inputFile = path.join('./uploads', `temp_asm_${timestamp}.asm`);
  const outputFile = path.join('./uploads', `temp_asm_${timestamp}_decompiled.c`);

  // Write the assembly code to a temporary file
  fs.writeFile(inputFile, assembly, (err) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to write temporary file' });
    }

    // Run the decompiler
    const decompiler = spawn('./simple_decompiler.exe', [inputFile, outputFile]);

    let stdout = '';
    let stderr = '';

    decompiler.stdout.on('data', (data) => {
      stdout += data.toString();
    });

    decompiler.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    decompiler.on('close', (code) => {
      // Clean up input file
      fs.unlink(inputFile, () => {});

      if (code !== 0) {
        return res.status(500).json({ error: 'Decompilation failed', stderr });
      }

      // Read the generated C file
      fs.readFile(outputFile, 'utf8', (err, data) => {
        if (err) {
          return res.status(500).json({ error: 'Failed to read decompiled file' });
        }

        res.json({
          decompiledCode: data,
          debugOutput: stdout
        });
      });
    });
  });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});