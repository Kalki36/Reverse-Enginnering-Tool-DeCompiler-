%{
#include "decompiler.tab.h"
%}

%%
[ \t\n]           ;
"FUNC"            { return FUNC; }
"MOV"             { return MOV; }
"ADD"             { return ADD; }
"SUB"             { return SUB; }
"RET"             { return RET; }
[a-zA-Z_][a-zA-Z0-9_]* { yylval.id = strdup(yytext); return IDENT; }
[0-9]+            { yylval.num = atoi(yytext); return NUMBER; }

. ;
%%

int yywrap() { return 1; }
