%{
#include "compiler.tab.h"
%}

%%
[ \t\n]           ;
"int"             { return INT; }
"return"          { return RETURN; }
"="               { return ASSIGN; }
"+"               { return PLUS; }
"-"               { return MINUS; }
"*"               { return MUL; }
"/"               { return DIV; }
"("               { return LPAREN; }
")"               { return RPAREN; }
";"               { return SEMI; }
[a-zA-Z_][a-zA-Z0-9_]* { yylval.id = strdup(yytext); return IDENT; }
[0-9]+            { yylval.num = atoi(yytext); return NUMBER; }

. ;
%%

int yywrap() { return 1; }