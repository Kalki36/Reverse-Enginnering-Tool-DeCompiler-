// Global variables to store file content and processed data
let originalCode = '';
let assemblyCode = '';
let decompiledCode = '';

// DOM elements
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const compileBtn = document.getElementById('compileBtn');
const decompileBtn = document.getElementById('decompileBtn');
const originalCodeEl = document.getElementById('originalCode');
const assemblyCodeEl = document.getElementById('assemblyCode');
const decompiledCodeEl = document.getElementById('decompiledCode');

// Event listeners
uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.style.backgroundColor = '#e3f2fd';
});

uploadArea.addEventListener('dragleave', () => {
    uploadArea.style.backgroundColor = '#f8f9fa';
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.style.backgroundColor = '#f8f9fa';
    
    if (e.dataTransfer.files.length) {
        handleFile(e.dataTransfer.files[0]);
    }
});

fileInput.addEventListener('change', (e) => {
    if (e.target.files.length) {
        handleFile(e.target.files[0]);
    }
});

compileBtn.addEventListener('click', compileToAssembly);
decompileBtn.addEventListener('click', decompileToC);

// Handle file selection
function handleFile(file) {
    if (file.type !== 'text/x-c' && !file.name.endsWith('.c')) {
        alert('Please select a C file (.c extension)');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
        originalCode = e.target.result;
        originalCodeEl.textContent = originalCode;
        compileBtn.disabled = false;
        
        // Reset subsequent steps
        assemblyCode = '';
        decompiledCode = '';
        assemblyCodeEl.textContent = '';
        decompiledCodeEl.textContent = '';
        decompileBtn.disabled = true;
        
        // Highlight step 1
        document.getElementById('step1').style.borderColor = '#3498db';
        document.getElementById('step2').style.borderColor = '#ddd';
        document.getElementById('step3').style.borderColor = '#ddd';
    };
    reader.readAsText(file);
}

// Compile C code to assembly
function compileToAssembly() {
    if (!originalCode) {
        alert('Please upload a C file first');
        return;
    }
    
    // Call the backend API to compile the code
    compileCode(originalCode);
}

// Decompile assembly to C
function decompileToC() {
    if (!assemblyCode) {
        alert('No assembly code to decompile');
        return;
    }
    
    // Call the backend API to decompile the assembly
    decompileAssembly(assemblyCode);
}

// Compile code using backend API
function compileCode(code) {
    // Show processing state
    assemblyCodeEl.textContent = '// Compiling...\n// Please wait...';
    
    fetch('/compile-text', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ code: code })
    })
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            assemblyCodeEl.textContent = `// Compilation error:\n${data.error}`;
            return;
        }
        
        assemblyCode = data.assemblyCode;
        assemblyCodeEl.textContent = assemblyCode;
        decompileBtn.disabled = false;
        
        // Highlight step 2
        document.getElementById('step1').style.borderColor = '#ddd';
        document.getElementById('step2').style.borderColor = '#3498db';
        document.getElementById('step3').style.borderColor = '#ddd';
    })
    .catch(error => {
        assemblyCodeEl.textContent = `// Compilation error:\n${error.message}`;
    });
}

// Decompile assembly using backend API
function decompileAssembly(assembly) {
    // Show processing state
    decompiledCodeEl.textContent = '// Decompiling...\n// Please wait...';
    
    fetch('/decompile-text', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ assembly: assembly })
    })
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            decompiledCodeEl.textContent = `// Decompilation error:\n${data.error}`;
            return;
        }
        
        decompiledCode = data.decompiledCode;
        decompiledCodeEl.textContent = decompiledCode;
        
        // Highlight step 3
        document.getElementById('step1').style.borderColor = '#ddd';
        document.getElementById('step2').style.borderColor = '#ddd';
        document.getElementById('step3').style.borderColor = '#3498db';
    })
    .catch(error => {
        decompiledCodeEl.textContent = `// Decompilation error:\n${error.message}`;
    });
}

// Initialize the page
document.addEventListener('DOMContentLoaded', () => {
    // Set initial state
    compileBtn.disabled = true;
    decompileBtn.disabled = true;
});