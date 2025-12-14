%{
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int yylex();
void yyerror(const char* s) { fprintf(stderr, "Error: %s\n", s); }

FILE *asmout;
extern FILE *yyin;
%}

%union {
    int num;
    char *id;
}

%token INT RETURN
%token <id> IDENT
%token <num> NUMBER
%token ASSIGN PLUS MINUS MUL DIV LPAREN RPAREN SEMI

%type <num> expr term  // Added type declarations

%%
program:
      INT IDENT LPAREN RPAREN '{' stmt_list RETURN expr SEMI '}'
      {
         fprintf(asmout, "FUNC %s\n", $2);
         fprintf(asmout, "RET eax\n");
      }
    ;

stmt_list:
      stmt_list stmt
    | /* empty */
    ;

stmt:
      INT IDENT ASSIGN expr SEMI
      {
          fprintf(asmout, "MOV %s, %d\n", $2, $4);  // Direct assignment
      }
    | IDENT ASSIGN expr SEMI
      {
          fprintf(asmout, "MOV %s, eax\n", $1);  // For now, assume eax has the value
      }
    ;

expr:
      expr PLUS term  
      { 
          $$ = $1 + $3;  // For constant folding
      }
    | expr MINUS term 
      { 
          $$ = $1 - $3;  // For constant folding
      }
    | term
      {
          $$ = $1;
      }
    ;

term:
      NUMBER          
      { 
          $$ = $1;
      }
    | IDENT           
      { 
          $$ = 0;  // Placeholder for variable values
      }
    ;

%%

int main(int argc, char **argv)
{
    if (argc < 3) {
        printf("Usage: %s input.c output.asm\n", argv[0]);
        return 1;
    }
    FILE *in = fopen(argv[1], "r");
    asmout = fopen(argv[2], "w");
    if (!in || !asmout) { perror("File error"); return 1; }
    yyin = in;
    yyparse();
    fclose(in);
    fclose(asmout);
    return 0;
}