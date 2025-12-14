# DeCompiler - A Simple Reverse Engineering Tool

This project provides a simple compiler and decompiler toolchain for educational purposes in reverse engineering.

## Components

1. **simple_compiler.exe** - Converts simple C code to assembly
2. **simple_decompiler.exe** - Converts assembly code back to C code
3. **decompiler.exe** - Original Flex/Bison based decompiler (advanced)
4. **compiler.exe** - Original Flex/Bison based compiler (advanced)

## Web Frontend

This project now includes a web-based frontend for easier interaction with the decompiler toolchain.

To run the web frontend:

1. Install Node.js dependencies:
   ```
   npm install
   ```

2. Start the server:
   ```
   npm start
   ```

3. Open your browser and navigate to http://localhost:3000

## Usage

### Simple Toolchain (Command Line)

1. Compile C code to assembly:
   ```
   ./simple_compiler.exe input.c output.asm
   ```

2. Decompile assembly back to C:
   ```
   ./simple_decompiler.exe input.asm output.c
   ```

### Example

Input C file (test_input.c):
```c
int main() {
    int a = 5;
    int b = 10;
    return a + b;
}
```

Compile to assembly:
```
./simple_compiler.exe test_input.c test_output.asm
```

Generated assembly (test_output.asm):
```
// Automatically compiled code
FUNC main
MOV a, 5
MOV b, 10
MOV eax, a
ADD eax, b
RET eax
```

Decompile back to C:
```
./simple_decompiler.exe test_output.asm final_output.c
```

Generated C code (final_output.c):
```c
// Automatically decompiled code
int main() {
    int eax;
    int ebx;
    int a;
    int b;
    a = 5;
    b = 10;
    eax = a;
    eax = eax + b;
    return eax;
}
```

## Building the Advanced Tools

To build the Flex/Bison based tools:
```
make all
```

Note: Requires Flex and Bison to be installed and in PATH.

## Requirements

- GCC compiler
- Flex lexer (for advanced tools)
- Bison parser generator (for advanced tools)
- Windows or Unix-like environment

## Limitations

- The simple tools only handle basic integer operations
- No support for complex data types, loops, or conditionals
- Designed for educational purposes only