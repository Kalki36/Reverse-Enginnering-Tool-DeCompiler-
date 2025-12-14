%{
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int yylex();
void yyerror(const char *s) { fprintf(stderr, "Error: %s\n", s); }

FILE *cfile;
extern FILE *yyin;
%}

%union {
    int num;
    char *id;
}

%token FUNC MOV ADD SUB RET
%token <id> IDENT
%token <num> NUMBER

%type <id> stmt_list stmt  // Added type declarations

%%
program:
    FUNC IDENT stmt_list RET IDENT
    {
        fprintf(cfile, "int %s() {\n", $2);
        fprintf(cfile, "    // Decompiled code\n");
        fprintf(cfile, "    int eax;\n");
        fprintf(cfile, "    int ebx;\n");
        // Variables will be declared as needed
        fprintf(cfile, "%s\n", $3);
        fprintf(cfile, "    return %s;\n", $5);
        fprintf(cfile, "}\n");
    }
    ;

stmt_list:
    stmt_list stmt
    {
        char *result = malloc(strlen($1) + strlen($2) + 10);
        sprintf(result, "%s    %s\n", $1, $2);
        $$ = result;
    }
    | stmt
    {
        char *result = malloc(strlen($1) + 10);
        sprintf(result, "%s\n", $1);
        $$ = result;
    }
    |
    {
        $$ = strdup("");
    }
    ;

stmt:
    MOV IDENT ',' NUMBER  
    { 
        char *result = malloc(100);
        sprintf(result, "int %s = %d;", $2, $4);
        $$ = result;
    }
    | MOV IDENT ',' IDENT   
    { 
        char *result = malloc(100);
        sprintf(result, "%s = %s;", $2, $4);
        $$ = result;
    }
    | ADD IDENT ',' IDENT   
    { 
        char *result = malloc(100);
        sprintf(result, "%s = %s + %s;", $2, $2, $4);
        $$ = result;
    }
    | SUB IDENT ',' IDENT   
    { 
        char *result = malloc(100);
        sprintf(result, "%s = %s - %s;", $2, $2, $4);
        $$ = result;
    }
    ;

%%

int main(int argc, char **argv)
{
    if (argc < 3) {
        printf("Usage: %s input.asm output.c\n", argv[0]);
        return 1;
    }
    FILE *in = fopen(argv[1], "r");
    cfile = fopen(argv[2], "w");
    if (!in || !cfile) { perror("File error"); return 1; }
    yyin = in;
    yyparse();
    fclose(in);
    fclose(cfile);
    return 0;
}