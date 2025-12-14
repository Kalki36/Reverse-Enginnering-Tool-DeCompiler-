#include <stdio.h>
#include "lex.yy.c"  // Include the lexer directly

extern FILE *yyin;
//extern YYSTYPE yylval;  // Use the type from lex.yy.c

int main(int argc, char **argv) {
    if (argc < 2) {
        printf("Usage: %s input.asm\n", argv[0]);
        return 1;
    }
    
    FILE *in = fopen(argv[1], "r");
    if (!in) {
        perror("File error");
        return 1;
    }
    
    yyin = in;
    
    int token;
    while ((token = yylex()) != 0) {
        printf("Token: %d ", token);
        switch (token) {
            case FUNC:
                printf("(FUNC)\n");
                break;
            case MOV:
                printf("(MOV)\n");
                break;
            case ADD:
                printf("(ADD)\n");
                break;
            case SUB:
                printf("(SUB)\n");
                break;
            case RET:
                printf("(RET)\n");
                break;
            case IDENT:
                printf("(IDENT: %s)\n", yylval.id);
                break;
            case NUMBER:
                printf("(NUMBER: %d)\n", yylval.num);
                break;
            default:
                printf("(CHAR: %c)\n", token);
                break;
        }
    }
    
    fclose(in);
    return 0;
}