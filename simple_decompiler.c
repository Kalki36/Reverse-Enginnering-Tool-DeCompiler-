#include <stdio.h>
#include <stdlib.h>
#include <string.h>

// Function to trim leading spaces
char* trim_leading_spaces(char* str) {
    while (*str == ' ') str++;
    return str;
}

int main(int argc, char **argv) {
    if (argc < 3) {
        printf("Usage: %s input.asm output.c\n", argv[0]);
        return 1;
    }
    
    FILE *in = fopen(argv[1], "r");
    FILE *out = fopen(argv[2], "w");
    
    if (!in || !out) {
        perror("File error");
        return 1;
    }
    
    char line[256];
    int in_function = 0;
    
    fprintf(out, "// Automatically decompiled code\n");
    
    while (fgets(line, sizeof(line), in)) {
        // Remove newline
        line[strcspn(line, "\n")] = 0;
        
        if (strlen(line) == 0) continue;
        
        printf("Processing line: %s\n", line);  // Debug output
        
        if (strncmp(line, "FUNC ", 5) == 0) {
            fprintf(out, "int %s() {\n", line + 5);
            fprintf(out, "    int eax;\n");
            fprintf(out, "    int ebx;\n");
            fprintf(out, "    int a;\n");
            fprintf(out, "    int b;\n");
            in_function = 1;
        }
        else if (strncmp(line, "MOV ", 4) == 0) {
            char reg1[50], reg2[50];
            if (sscanf(line + 4, "%[^,] , %s", reg1, reg2) == 2) {
                // Trim leading spaces
                char *trimmed_reg1 = trim_leading_spaces(reg1);
                char *trimmed_reg2 = trim_leading_spaces(reg2);
                
                printf("MOV: reg1='%s', reg2='%s'\n", trimmed_reg1, trimmed_reg2);  // Debug output
                
                // Check if reg2 is a number
                int val;
                char *endptr;
                val = strtol(trimmed_reg2, &endptr, 10);
                if (*endptr == '\0') {  // It's a number
                    fprintf(out, "    %s = %d;\n", trimmed_reg1, val);
                } else {  // It's a register or variable
                    fprintf(out, "    %s = %s;\n", trimmed_reg1, trimmed_reg2);
                }
            }
        }
        else if (strncmp(line, "ADD ", 4) == 0) {
            char reg1[50], reg2[50];
            if (sscanf(line + 4, "%[^,] , %s", reg1, reg2) == 2) {
                // Trim leading spaces
                char *trimmed_reg1 = trim_leading_spaces(reg1);
                char *trimmed_reg2 = trim_leading_spaces(reg2);
                
                fprintf(out, "    %s = %s + %s;\n", trimmed_reg1, trimmed_reg1, trimmed_reg2);
            }
        }
        else if (strncmp(line, "SUB ", 4) == 0) {
            char reg1[50], reg2[50];
            if (sscanf(line + 4, "%[^,] , %s", reg1, reg2) == 2) {
                // Trim leading spaces
                char *trimmed_reg1 = trim_leading_spaces(reg1);
                char *trimmed_reg2 = trim_leading_spaces(reg2);
                
                fprintf(out, "    %s = %s - %s;\n", trimmed_reg1, trimmed_reg1, trimmed_reg2);
            }
        }
        else if (strncmp(line, "RET ", 4) == 0) {
            char reg[50];
            strcpy(reg, line + 4);
            // Trim leading spaces
            char *trimmed_reg = trim_leading_spaces(reg);
            
            fprintf(out, "    return %s;\n", trimmed_reg);
        }
    }
    
    if (in_function) {
        fprintf(out, "}\n");
    }
    
    fclose(in);
    fclose(out);
    return 0;
}