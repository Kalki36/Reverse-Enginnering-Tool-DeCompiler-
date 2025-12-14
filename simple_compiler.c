#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(int argc, char **argv) {
    if (argc < 3) {
        printf("Usage: %s input.c output.asm\n", argv[0]);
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
    
    fprintf(out, "// Automatically compiled code\n");
    fprintf(out, "FUNC main\n");
    
    while (fgets(line, sizeof(line), in)) {
        // Remove newline
        line[strcspn(line, "\n")] = 0;
        
        if (strlen(line) == 0) continue;
        
        printf("Processing line: %s\n", line);  // Debug output
        
        // Look for function declaration: int main() {
        if (strstr(line, "int main()")) {
            in_function = 1;
            continue;
        }
        
        // Skip opening and closing braces
        if (strcmp(line, "{") == 0 || strcmp(line, "}") == 0) {
            continue;
        }
        
        // Look for variable declarations: int var = value;
        char var_name[50];
        int value;
        if (sscanf(line, "    int %s = %d;", var_name, &value) == 2) {
            fprintf(out, "MOV %s, %d\n", var_name, value);
            continue;
        }
        
        // Look for return statements: return var1 + var2;
        char var1[50], op[10], var2[50];
        if (sscanf(line, "    return %s %s %s;", var1, op, var2) == 3) {
            if (strcmp(op, "+") == 0) {
                fprintf(out, "MOV eax, %s\n", var1);
                fprintf(out, "ADD eax, %s\n", var2);
                fprintf(out, "RET eax\n");
            } else if (strcmp(op, "-") == 0) {
                fprintf(out, "MOV eax, %s\n", var1);
                fprintf(out, "SUB eax, %s\n", var2);
                fprintf(out, "RET eax\n");
            }
            continue;
        }
        
        // Look for simple return statements: return var;
        if (sscanf(line, "    return %s;", var1) == 1) {
            fprintf(out, "RET %s\n", var1);
            continue;
        }
    }
    
    fclose(in);
    fclose(out);
    return 0;
}