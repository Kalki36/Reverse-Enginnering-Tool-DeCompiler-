@echo off
echo DeCompiler Toolchain
echo ===================

if "%1"=="" goto help
if "%1"=="compile" goto compile
if "%1"=="decompile" goto decompile
if "%1"=="test" goto test
goto help

:compile
if "%2"=="" goto compile_help
if "%3"=="" goto compile_help
echo Compiling %2 to %3...
simple_compiler.exe %2 %3
goto end

:compile_help
echo Usage: decompiler.bat compile input.c output.asm
goto end

:decompile
if "%2"=="" goto decompile_help
if "%3"=="" goto decompile_help
echo Decompiling %2 to %3...
simple_decompiler.exe %2 %3
goto end

:decompile_help
echo Usage: decompiler.bat decompile input.asm output.c
goto end

:test
echo Testing the complete toolchain...
echo Creating test file...
echo int main() { > test.c
echo     int a = 5; >> test.c
echo     int b = 10; >> test.c
echo     return a + b; >> test.c
echo } >> test.c
echo Compiling...
simple_compiler.exe test.c test.asm
echo Decompiling...
simple_decompiler.exe test.asm test_decompiled.c
echo Done! Check test_decompiled.c
goto end

:help
echo Usage:
echo   decompiler.bat compile input.c output.asm
echo   decompiler.bat decompile input.asm output.c
echo   decompiler.bat test
echo.
echo The test command runs a complete example.
goto end

:end