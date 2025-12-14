# Updated makefile for Windows environment
all: compiler decompiler

compiler: compiler.l compiler.y
	bison -d compiler.y
	flex compiler.l
	gcc -o compiler compiler.tab.c lex.yy.c

decompiler: decompiler.l decompiler.y
	bison -d decompiler.y
	flex decompiler.l
	gcc -o decompiler decompiler.tab.c lex.yy.c

clean:
	del *.tab.* *.yy.* compiler.exe decompiler.exe 2>nul || echo "Nothing to clean"

test: all
	@echo "Testing compiler..."
	./compiler.exe examples/simple.c simple.asm
	type simple.asm
	@echo "Testing decompiler..."
	./decompiler.exe simple.asm decompiled.c
	type decompiled.c