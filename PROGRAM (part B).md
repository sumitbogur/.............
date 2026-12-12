PROGRAM 7

1. A compiler design team needs a tool to convert arithmetic expressions from infix notation to postfix notation for efficient code generation. The expression contains alphanumeric operands, operators (+, -, *, /, %, ^), and brackets: (, ), {, }, [, ]. Develop a C program that supports the following:
a. Read an infix expression.
b. Validate the expression for correct bracket nesting and syntax.
c. Convert the valid infix expression to postfix notation.

Note: An input expression is valid if:
• Operators must have valid operands on both sides.
• Open brackets must be closed by the same type of brackets.
• Open brackets must be closed in the correct order.

Every close bracket has a corresponding open bracket of the same type.

#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <ctype.h>

#define MAX 200

int isOpeningBracket(char ch) {
    return (ch == '(' || ch == '{' || ch == '[');
}

int isClosingBracket(char ch) {
    return (ch == ')' || ch == '}' || ch == ']');
}

int isMatchingPair(char open, char close) {
    if (open == '(' && close == ')') return 1;
    if (open == '{' && close == '}') return 1;
    if (open == '[' && close == ']') return 1;
    return 0;
}

int isOperator(char ch) {
    return (ch == '+' || ch == '-' || ch == '*' || ch == '/' || ch == '%' || ch == '^');
}

int precedence(char op) {
    switch (op) {
        case '^': return 3;
        case '*':
        case '/':
        case '%': return 2;
        case '+':
        case '-': return 1;
        default:  return 0;
    }
}

int validateExpression(char *exp) {
    char stack[MAX];
    int top = -1;
    int len = strlen(exp);
    int expectOperand = 1;

    if (len == 0) return 0;

    for (int i = 0; i < len; i++) {
        char ch = exp[i];

        if (isspace(ch)) continue;

        if (isalnum(ch)) {
            if (!expectOperand) return 0;
            expectOperand = 0;
        } else if (isOpeningBracket(ch)) {
            if (!expectOperand) return 0;
            stack[++top] = ch;
        } else if (isClosingBracket(ch)) {
            if (expectOperand) return 0;
            if (top == -1 || !isMatchingPair(stack[top], ch)) return 0;
            top--;
        } else if (isOperator(ch)) {
            if (expectOperand) return 0;
            expectOperand = 1;
        } else {
            return 0;
        }
    }

    if (top != -1 || expectOperand) {
        return 0;
    }
    return 1;
}

void infixToPostfix(char *infix, char *postfix) {
    char stack[MAX];
    int top = -1;
    int k = 0;

    for (int i = 0; infix[i] != '\0'; i++) {
        char ch = infix[i];

        if (isspace(ch)) continue;

        if (isalnum(ch)) {
            postfix[k++] = ch;
        } else if (isOpeningBracket(ch)) {
            stack[++top] = ch;
        } else if (isClosingBracket(ch)) {
            while (top != -1 && !isOpeningBracket(stack[top])) {
                postfix[k++] = stack[top--];
            }
            if (top != -1) top--;
        } else if (isOperator(ch)) {

            while (top != -1 && isOperator(stack[top])) {
                if ((ch == '^' && precedence(ch) < precedence(stack[top])) ||
                    (ch != '^' && precedence(ch) <= precedence(stack[top]))) {
                    postfix[k++] = stack[top--];
                } else {
                    break;
                }
            }
            stack[++top] = ch;
        }
    }

    while (top != -1) {
        postfix[k++] = stack[top--];
    }
    postfix[k] = '\0';
}

int main() {
    char infix[MAX], postfix[MAX];

    printf("Enter Infix Expression: ");
    if (scanf(" %[^\n]", infix) != 1) {
        printf("Error reading input.\n");
        return 1;
    }

    printf("\n--- Validation ---\n");
    if (!validateExpression(infix)) {
        printf("Invalid Infix Expression! Check operator syntax or bracket matching.\n");
        return 0;
    }

    printf("Syntax Status: VALID\n");
    infixToPostfix(infix, postfix);
    printf("Postfix Expression: %s\n", postfix);

    return 0;
}

PROGRAM 8

2. A University wants to manage student records effectively. Each student record contains USN, Name, Semester (1-8), and Department. Choose suitable data structure (Singly Linked List/ Doubly Linked List/Circular Linked Lists) and develop a menu-driven C program to manage these records with the following operations:
a. Create a list of student records (choose any insertion method: beginning /end).
b. View all student records.
c. Display student records for a given semester.
d. Insert the new student in the list after the given student’s name.
e. Delete a student record (based on USN or Name)

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct StudentNode {
    char usn[20];
    char name[50];
    int sem;
    char dept[20];
    struct StudentNode *next;
} StudentNode;

StudentNode* createStudentNode() {
    StudentNode *newNode = (StudentNode *)malloc(sizeof(StudentNode));
    if (newNode == NULL) {
        printf("Memory allocation failed!\n");
        return NULL;
    }
    printf("Enter USN: ");
    scanf(" %s", newNode->usn);
    printf("Enter Name: ");
    scanf(" %[^\n]", newNode->name);
    printf("Enter Semester (1-8): ");
    scanf("%d", &newNode->sem);
    printf("Enter Department: ");
    scanf(" %s", newNode->dept);
    newNode->next = NULL;
    return newNode;
}

StudentNode* insertEnd(StudentNode *head) {
    StudentNode *newNode = createStudentNode();
    if (newNode == NULL) return head;

    if (head == NULL) {
        return newNode;
    }

    StudentNode *temp = head;
    while (temp->next != NULL) {
        temp = temp->next;
    }
    temp->next = newNode;
    printf("Student record added successfully.\n");
    return head;
}

void displayAll(StudentNode *head) {
    if (head == NULL) {
        printf("\nNo student records available.\n");
        return;
    }

    printf("\n%-15s %-25s %-10s %-15s\n", "USN", "Name", "Semester", "Department");
    printf("-----------------------------------------------------------------\n");
    StudentNode *temp = head;
    while (temp != NULL) {
        printf("%-15s %-25s %-10d %-15s\n", temp->usn, temp->name, temp->sem, temp->dept);
        temp = temp->next;
    }
}

void displayBySemester(StudentNode *head) {
    if (head == NULL) {
        printf("\nNo student records available.\n");
        return;
    }

    int targetSem, found = 0;
    printf("Enter Semester to filter (1-8): ");
    scanf("%d", &targetSem);

    printf("\n--- Students in Semester %d ---\n", targetSem);
    printf("%-15s %-25s %-10s %-15s\n", "USN", "Name", "Semester", "Department");
    printf("-----------------------------------------------------------------\n");

    StudentNode *temp = head;
    while (temp != NULL) {
        if (temp->sem == targetSem) {
            printf("%-15s %-25s %-10d %-15s\n", temp->usn, temp->name, temp->sem, temp->dept);
            found = 1;
        }
        temp = temp->next;
    }

    if (!found) {
        printf("No records found for Semester %d.\n", targetSem);
    }
}

StudentNode* insertAfterName(StudentNode *head) {
    if (head == NULL) {
        printf("\nList is empty! Add records first.\n");
        return NULL;
    }

    char targetName[50];
    printf("Enter target student name after which to insert: ");
    scanf(" %[^\n]", targetName);

    StudentNode *temp = head;
    while (temp != NULL && strcasecmp(temp->name, targetName) != 0) {
        temp = temp->next;
    }

    if (temp == NULL) {
        printf("Student with name '%s' not found.\n", targetName);
        return head;
    }

    printf("\nEnter details for the new student:\n");
    StudentNode *newNode = createStudentNode();
    newNode->next = temp->next;
    temp->next = newNode;
    printf("Record inserted successfully after '%s'.\n", targetName);
    return head;
}

StudentNode* deleteRecord(StudentNode *head) {
    if (head == NULL) {
        printf("\nList is empty! No record to delete.\n");
        return NULL;
    }

    int delChoice;
    printf("\nDelete by:\n1. USN\n2. Name\nEnter choice (1-2): ");
    scanf("%d", &delChoice);

    char key[50];
    if (delChoice == 1) {
        printf("Enter USN to delete: ");
        scanf(" %s", key);
    } else if (delChoice == 2) {
        printf("Enter Name to delete: ");
        scanf(" %[^\n]", key);
    } else {
        printf("Invalid choice.\n");
        return head;
    }

    StudentNode *temp = head;
    StudentNode *prev = NULL;

    while (temp != NULL) {
        int match = (delChoice == 1) ? (strcmp(temp->usn, key) == 0) : (strcasecmp(temp->name, key) == 0);
        if (match) {
            if (prev == NULL) {
                head = temp->next;
            } else {
                prev->next = temp->next;
            }
            printf("Record matching '%s' deleted successfully.\n", key);
            free(temp);
            return head;
        }
        prev = temp;
        temp = temp->next;
    }

    printf("No matching record found for '%s'.\n", key);
    return head;
}

void freeAll(StudentNode *head) {
    StudentNode *temp;
    while (head != NULL) {
        temp = head;
        head = head->next;
        free(temp);
    }
}

int main() {
    StudentNode *head = NULL;
    int choice;

    while (1) {
        printf("\n======== STUDENT RECORD MANAGEMENT ========\n");
        printf("1. Add Student Record\n");
        printf("2. View All Student Records\n");
        printf("3. Display Records by Semester\n");
        printf("4. Insert Student After a Name\n");
        printf("5. Delete Student Record (by USN or Name)\n");
        printf("6. Exit\n");
        printf("Enter your choice (1-6): ");

        if (scanf("%d", &choice) != 1) {
            printf("Invalid input! Exiting.\n");
            break;
        }

        switch (choice) {
            case 1:
                head = insertEnd(head);
                break;
            case 2:
                displayAll(head);
                break;
            case 3:
                displayBySemester(head);
                break;
            case 4:
                head = insertAfterName(head);
                break;
            case 5:
                head = deleteRecord(head);
                break;
            case 6:
                freeAll(head);
                printf("Exiting Student Record Management. Goodbye!\n");
                return 0;
            default:
                printf("Invalid choice! Choose between 1 and 6.\n");
        }
    }

    freeAll(head);
    return 0;
}

PROGRAM 9

3. A manufacturing unit needs a system (repository) to manage machine parts used in assembly. Each part has:
• Part Name (e.g., “Bolt”, “Wheel”)
• Part Number (alphanumeric, e.g., “P1001”, “BOLT23”)
• Model Number (e.g., “M2024”, “X100”)
• Description (e.g., “Stainless steel “)

Develop a C program to implement the following three operations.
a. Add a new part to the inventory/repository
b. Remove an obsolete part (by part number or model number)
c. Search and display part details (by part number or model number)

All three operations happen frequently without any order. Choose suitable data structure that results in the best performance.

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define TABLE_SIZE 17

typedef struct PartNode {
    char part_no[30];
    char part_name[50];
    char model_no[30];
    char description[100];
    struct PartNode *next;
} PartNode;

PartNode* hashTable[TABLE_SIZE];

unsigned int hash(const char *key) {
    unsigned long hashVal = 0;
    while (*key) {
        hashVal = (hashVal * 31) + (unsigned char)(*key);
        key++;
    }
    return hashVal % TABLE_SIZE;
}

void addPart() {
    PartNode *newNode = (PartNode *)malloc(sizeof(PartNode));
    if (newNode == NULL) {
        printf("Memory allocation failed!\n");
        return;
    }

    printf("\nEnter Part Number (e.g., P1001, BOLT23): ");
    scanf(" %s", newNode->part_no);
    printf("Enter Part Name (e.g., Bolt, Wheel): ");
    scanf(" %[^\n]", newNode->part_name);
    printf("Enter Model Number (e.g., M2024, X100): ");
    scanf(" %s", newNode->model_no);
    printf("Enter Description (e.g., Stainless steel): ");
    scanf(" %[^\n]", newNode->description);

    unsigned int index = hash(newNode->part_no);

    newNode->next = hashTable[index];
    hashTable[index] = newNode;

    printf("Part '%s' added to repository successfully (Bucket: %u).\n", newNode->part_no, index);
}

void removePart() {
    int opt;
    printf("\nRemove Part by:\n1. Part Number\n2. Model Number\nEnter option (1-2): ");
    if (scanf("%d", &opt) != 1) return;

    char key[50];
    printf("Enter identifier to remove: ");
    scanf(" %s", key);

    int removedCount = 0;

    if (opt == 1) {
        unsigned int index = hash(key);
        PartNode *curr = hashTable[index];
        PartNode *prev = NULL;

        while (curr != NULL) {
            if (strcmp(curr->part_no, key) == 0) {
                if (prev == NULL) {
                    hashTable[index] = curr->next;
                } else {
                    prev->next = curr->next;
                }
                free(curr);
                printf("Part with Part Number '%s' removed successfully.\n", key);
                return;
            }
            prev = curr;
            curr = curr->next;
        }
        printf("No part found with Part Number '%s'.\n", key);
    } else if (opt == 2) {

        for (int i = 0; i < TABLE_SIZE; i++) {
            PartNode *curr = hashTable[i];
            PartNode *prev = NULL;

            while (curr != NULL) {
                if (strcmp(curr->model_no, key) == 0) {
                    PartNode *toDelete = curr;
                    if (prev == NULL) {
                        hashTable[i] = curr->next;
                        curr = hashTable[i];
                    } else {
                        prev->next = curr->next;
                        curr = curr->next;
                    }
                    free(toDelete);
                    removedCount++;
                } else {
                    prev = curr;
                    curr = curr->next;
                }
            }
        }

        if (removedCount > 0) {
            printf("Removed %d obsolete part(s) matching Model Number '%s'.\n", removedCount, key);
        } else {
            printf("No part found with Model Number '%s'.\n", key);
        }
    } else {
        printf("Invalid option.\n");
    }
}

void searchPart() {
    int opt;
    printf("\nSearch Part by:\n1. Part Number\n2. Model Number\nEnter option (1-2): ");
    if (scanf("%d", &opt) != 1) return;

    char key[50];
    printf("Enter identifier to search: ");
    scanf(" %s", key);

    int found = 0;

    if (opt == 1) {
        unsigned int index = hash(key);
        PartNode *curr = hashTable[index];

        while (curr != NULL) {
            if (strcmp(curr->part_no, key) == 0) {
                printf("\nPart Found!\n");
                printf("  Part Number : %s\n", curr->part_no);
                printf("  Part Name   : %s\n", curr->part_name);
                printf("  Model Number: %s\n", curr->model_no);
                printf("  Description : %s\n", curr->description);
                found = 1;
                break;
            }
            curr = curr->next;
        }
    } else if (opt == 2) {
        printf("\nMatching parts for Model Number '%s':\n", key);
        for (int i = 0; i < TABLE_SIZE; i++) {
            PartNode *curr = hashTable[i];
            while (curr != NULL) {
                if (strcmp(curr->model_no, key) == 0) {
                    printf("------------------------------------------\n");
                    printf("  Part Number : %s\n", curr->part_no);
                    printf("  Part Name   : %s\n", curr->part_name);
                    printf("  Model Number: %s\n", curr->model_no);
                    printf("  Description : %s\n", curr->description);
                    found = 1;
                }
                curr = curr->next;
            }
        }
    } else {
        printf("Invalid option.\n");
        return;
    }

    if (!found) {
        printf("No part found matching '%s'.\n", key);
    }
}

void freeHashTable() {
    for (int i = 0; i < TABLE_SIZE; i++) {
        PartNode *curr = hashTable[i];
        while (curr != NULL) {
            PartNode *temp = curr;
            curr = curr->next;
            free(temp);
        }
        hashTable[i] = NULL;
    }
}

int main() {
    for (int i = 0; i < TABLE_SIZE; i++) {
        hashTable[i] = NULL;
    }

    int choice;
    while (1) {
        printf("\n======= MACHINE PARTS REPOSITORY (HASH TABLE) =======\n");
        printf("1. Add Part\n");
        printf("2. Remove Obsolete Part\n");
        printf("3. Search Part Details\n");
        printf("4. Exit\n");
        printf("Enter choice (1-4): ");

        if (scanf("%d", &choice) != 1) {
            printf("Invalid input! Exiting.\n");
            break;
        }

        switch (choice) {
            case 1:
                addPart();
                break;
            case 2:
                removePart();
                break;
            case 3:
                searchPart();
                break;
            case 4:
                freeHashTable();
                printf("Exiting repository. Goodbye!\n");
                return 0;
            default:
                printf("Invalid selection! Please enter 1-4.\n");
        }
    }

    freeHashTable();
    return 0;
}

PROGRAM 10

4. Develop a C program by selecting suitable data structure to manage hierarchical data/information having keys (numeric). The program shall provide appropriate operations such as insertion of information, traversal (display of all information), quick search for information based on the key. Demonstrate the solution using relevant test cases.

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct BSTNode {
    int key;
    char info[100];
    struct BSTNode *left;
    struct BSTNode *right;
} BSTNode;

BSTNode* createNode(int key, const char *info) {
    BSTNode *newNode = (BSTNode *)malloc(sizeof(BSTNode));
    newNode->key = key;
    strcpy(newNode->info, info);
    newNode->left = NULL;
    newNode->right = NULL;
    return newNode;
}

BSTNode* insert(BSTNode *root, int key, const char *info) {
    if (root == NULL) {
        printf("Inserted node with Key %d successfully.\n", key);
        return createNode(key, info);
    }

    if (key < root->key) {
        root->left = insert(root->left, key, info);
    } else if (key > root->key) {
        root->right = insert(root->right, key, info);
    } else {
        printf("Duplicate key! Key %d already exists. Skipping insertion.\n", key);
    }
    return root;
}

void inorder(BSTNode *root) {
    if (root != NULL) {
        inorder(root->left);
        printf("%-10d %-35s\n", root->key, root->info);
        inorder(root->right);
    }
}

void preorder(BSTNode *root) {
    if (root != NULL) {
        printf("%-10d %-35s\n", root->key, root->info);
        preorder(root->left);
        preorder(root->right);
    }
}

BSTNode* search(BSTNode *root, int key) {
    if (root == NULL || root->key == key) {
        return root;
    }

    if (key < root->key) {
        return search(root->left, key);
    }
    return search(root->right, key);
}

void freeTree(BSTNode *root) {
    if (root != NULL) {
        freeTree(root->left);
        freeTree(root->right);
        free(root);
    }
}

int main() {
    BSTNode *root = NULL;
    int choice, key;
    char info[100];

    while (1) {
        printf("\n======= HIERARCHICAL DATA MANAGER (BST) =======\n");
        printf("1. Insert Information\n");
        printf("2. Inorder Traversal (Sorted Display)\n");
        printf("3. Preorder Traversal (Hierarchical Order)\n");
        printf("4. Quick Search by Key\n");
        printf("5. Exit\n");
        printf("Enter your choice (1-5): ");

        if (scanf("%d", &choice) != 1) {
            printf("Invalid input! Exiting.\n");
            break;
        }

        switch (choice) {
            case 1:
                printf("Enter numeric key (e.g., Department/Unit ID): ");
                scanf("%d", &key);
                printf("Enter Information/Label: ");
                scanf(" %[^\n]", info);
                root = insert(root, key, info);
                break;

            case 2:
                if (root == NULL) {
                    printf("\nTree is empty! No records to display.\n");
                } else {
                    printf("\n%-10s %-35s\n", "Key", "Information");
                    printf("---------------------------------------------\n");
                    inorder(root);
                }
                break;

            case 3:
                if (root == NULL) {
                    printf("\nTree is empty! No records to display.\n");
                } else {
                    printf("\n%-10s %-35s\n", "Key", "Information");
                    printf("---------------------------------------------\n");
                    preorder(root);
                }
                break;

            case 4:
                if (root == NULL) {
                    printf("\nTree is empty!\n");
                } else {
                    printf("Enter numeric key to search: ");
                    scanf("%d", &key);
                    BSTNode *result = search(root, key);
                    if (result != NULL) {
                        printf("\nRecord Found!\n");
                        printf("Key        : %d\n", result->key);
                        printf("Information: %s\n", result->info);
                    } else {
                        printf("\nRecord with Key %d not found.\n", key);
                    }
                }
                break;

            case 5:
                freeTree(root);
                printf("Exiting Hierarchical Manager. Goodbye!\n");
                return 0;

            default:
                printf("Invalid choice! Choose between 1 and 5.\n");
        }
    }

    freeTree(root);
    return 0;
}

PROGARM 11

Develop a C program to store employee records having fields: emp-no, name, designation, department) using suitable Indexing mechanism. The program shall support record management operations such adding new employee, search for employee details based on emp-no, remove employee record based on emp-no, and display employee records based on department. Demonstrate the correctness of the implementation using appropriate test cases.

#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <ctype.h>

#define MAX 100

typedef struct {
    int emp_no;
    char name[50];
    char designation[50];
    char department[50];
    int is_active;
} Employee;

typedef struct {
    int emp_no;
    int record_idx;
} IndexEntry;

Employee dataFile[MAX];
IndexEntry indexTable[MAX];
int totalRecords = 0;
int indexCount = 0;

int caseInsensitiveCompare(const char *s1, const char *s2) {
    while (*s1 && *s2) {
        if (tolower((unsigned char)*s1) != tolower((unsigned char)*s2)) {
            return (tolower((unsigned char)*s1) - tolower((unsigned char)*s2));
        }
        s1++;
        s2++;
    }
    return (tolower((unsigned char)*s1) - tolower((unsigned char)*s2));
}

void insertIntoIndexTable(int emp_no, int record_idx) {
    int i = indexCount - 1;
    while (i >= 0 && indexTable[i].emp_no > emp_no) {
        indexTable[i + 1] = indexTable[i];
        i--;
    }
    indexTable[i + 1].emp_no = emp_no;
    indexTable[i + 1].record_idx = record_idx;
    indexCount++;
}

int searchIndex(int emp_no) {
    int low = 0, high = indexCount - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (indexTable[mid].emp_no == emp_no) {
            return mid;
        } else if (indexTable[mid].emp_no < emp_no) {
            low = mid + 1;
        } else {
            high = mid - 1;
        }
    }
    return -1;
}

void addEmployee() {
    if (totalRecords >= MAX) {
        printf("Store full! Cannot add more.\n");
        return;
    }

    int emp_no;
    printf("\nEnter Employee Number (emp-no): ");
    if (scanf("%d", &emp_no) != 1) return;

    if (searchIndex(emp_no) != -1) {
        printf("Error: Employee with emp-no %d already exists!\n", emp_no);
        return;
    }

    Employee emp;
    emp.emp_no = emp_no;

    printf("Enter Name: ");
    scanf(" %[^\n]", emp.name);
    printf("Enter Designation: ");
    scanf(" %[^\n]", emp.designation);
    printf("Enter Department: ");
    scanf(" %[^\n]", emp.department);
    emp.is_active = 1;

    dataFile[totalRecords] = emp;
    insertIntoIndexTable(emp.emp_no, totalRecords);
    totalRecords++;

    printf("Employee added and indexed successfully.\n");
}

void searchEmployee() {
    int emp_no;
    printf("\nEnter emp-no to search: ");
    if (scanf("%d", &emp_no) != 1) return;

    int idxPos = searchIndex(emp_no);
    if (idxPos == -1) {
        printf("Employee with emp-no %d not found.\n", emp_no);
        return;
    }

    int recPos = indexTable[idxPos].record_idx;
    Employee emp = dataFile[recPos];

    printf("\n--- Employee Found ---\n");
    printf("Emp No      : %d\n", emp.emp_no);
    printf("Name        : %s\n", emp.name);
    printf("Designation : %s\n", emp.designation);
    printf("Department  : %s\n", emp.department);
}

void removeEmployee() {
    int emp_no;
    printf("\nEnter emp-no to remove: ");
    if (scanf("%d", &emp_no) != 1) return;

    int idxPos = searchIndex(emp_no);
    if (idxPos == -1) {
        printf("Employee with emp-no %d not found.\n", emp_no);
        return;
    }

    int recPos = indexTable[idxPos].record_idx;
    dataFile[recPos].is_active = 0;

    for (int i = idxPos; i < indexCount - 1; i++) {
        indexTable[i] = indexTable[i + 1];
    }
    indexCount--;

    printf("Employee with emp-no %d removed successfully.\n", emp_no);
}

void displayByDepartment() {
    char dept[50];
    printf("\nEnter Department name: ");
    scanf(" %[^\n]", dept);

    int found = 0;
    printf("\n%-10s %-25s %-20s %-15s\n", "Emp No", "Name", "Designation", "Department");
    printf("----------------------------------------------------------------------\n");

    for (int i = 0; i < indexCount; i++) {
        int recPos = indexTable[i].record_idx;
        if (dataFile[recPos].is_active && caseInsensitiveCompare(dataFile[recPos].department, dept) == 0) {
            printf("%-10d %-25s %-20s %-15s\n",
                   dataFile[recPos].emp_no,
                   dataFile[recPos].name,
                   dataFile[recPos].designation,
                   dataFile[recPos].department);
            found = 1;
        }
    }

    if (!found) {
        printf("No active employees found in department: %s\n", dept);
    }
}

int main() {

    int choice;

    while (1) {
        printf("\n======= EMPLOYEE INDEXED RECORD SYSTEM =======\n");
        printf("1. Add Employee\n");
        printf("2. Search Employee by emp-no\n");
        printf("3. Remove Employee by emp-no\n");
        printf("4. Display Employees by Department\n");
        printf("5. Exit\n");
        printf("Enter choice (1-5): ");

        if (scanf("%d", &choice) != 1) {
            printf("Invalid input! Goodbye!\n");
            break;
        }

        switch (choice) {
            case 1:
                addEmployee();
                break;
            case 2:
                searchEmployee();
                break;
            case 3:
                removeEmployee();
                break;
            case 4:
                displayByDepartment();
                break;
            case 5:
                printf("Exiting system. Goodbye!\n");
                return 0;
            default:
                printf("Invalid choice! Enter 1-5.\n");
        }
    }

    return 0;
}

PROGRAM 12

A transportation department wants to analyse connectivity between cities. Each city has a City Name and cities are interconnected (not necessarily all) with roads. Develop a menu-driven C program with the following operations:
a. Create a graph representing N cities with interconnecting roads.
b. Display the graph representation.
c. Print all cities reachable by road from a given city.
d. Check whether any two given cities are connected via road.

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAX_CITIES 20
#define NAME_LEN 50

char cityNames[MAX_CITIES][NAME_LEN];
int adjMatrix[MAX_CITIES][MAX_CITIES];
int numCities = 0;

int getCityIndex(const char *name) {
    for (int i = 0; i < numCities; i++) {
        if (strcmp(cityNames[i], name) == 0) {
            return i;
        }
    }
    return -1;
}

void createGraph() {
    int roads;
    printf("\nEnter number of cities (N, max %d): ", MAX_CITIES);
    if (scanf("%d", &numCities) != 1 || numCities <= 0 || numCities > MAX_CITIES) {
        printf("Invalid number of cities!\n");
        numCities = 0;
        return;
    }

    for (int i = 0; i < numCities; i++) {
        for (int j = 0; j < numCities; j++) {
            adjMatrix[i][j] = 0;
        }
    }

    printf("Enter names of %d cities:\n", numCities);
    for (int i = 0; i < numCities; i++) {
        printf("  City %d: ", i + 1);
        scanf(" %[^\n]", cityNames[i]);
    }

    printf("\nEnter total number of bidirectional roads: ");
    scanf("%d", &roads);

    for (int i = 0; i < roads; i++) {
        char src[NAME_LEN], dest[NAME_LEN];
        printf("  Road %d (format: CityA CityB): ", i + 1);
        scanf(" %s %s", src, dest);

        int u = getCityIndex(src);
        int v = getCityIndex(dest);

        if (u != -1 && v != -1) {
            adjMatrix[u][v] = 1;
            adjMatrix[v][u] = 1;
        } else {
            printf("  Error: City '%s' or '%s' not found. Skipping road.\n", src, dest);
        }
    }

    printf("Graph created successfully.\n");
}

void displayGraph() {
    if (numCities == 0) {
        printf("\nGraph is empty! Create the graph first.\n");
        return;
    }

    printf("\n--- GRAPH (ADJACENCY MATRIX) ---\n");
    printf("%-15s", "");
    for (int i = 0; i < numCities; i++) {
        printf("%-15s", cityNames[i]);
    }
    printf("\n");

    for (int i = 0; i < numCities; i++) {
        printf("%-15s", cityNames[i]);
        for (int j = 0; j < numCities; j++) {
            printf("%-15d", adjMatrix[i][j]);
        }
        printf("\n");
    }
}

void dfs(int current, int visited[]) {
    visited[current] = 1;
    for (int i = 0; i < numCities; i++) {
        if (adjMatrix[current][i] == 1 && !visited[i]) {
            dfs(i, visited);
        }
    }
}

void printReachableCities() {
    if (numCities == 0) {
        printf("\nGraph is empty!\n");
        return;
    }

    char startCity[NAME_LEN];
    printf("\nEnter starting city: ");
    scanf(" %[^\n]", startCity);

    int startIdx = getCityIndex(startCity);
    if (startIdx == -1) {
        printf("City '%s' not found in graph.\n", startCity);
        return;
    }

    int visited[MAX_CITIES] = {0};
    dfs(startIdx, visited);

    printf("\nCities reachable from '%s':\n", startCity);
    int count = 0;
    for (int i = 0; i < numCities; i++) {
        if (i != startIdx && visited[i]) {
            printf("  - %s\n", cityNames[i]);
            count++;
        }
    }

    if (count == 0) {
        printf("  No other cities are reachable from %s.\n", startCity);
    }
}

void checkConnection() {
    if (numCities == 0) {
        printf("\nGraph is empty!\n");
        return;
    }

    char cityA[NAME_LEN], cityB[NAME_LEN];
    printf("\nEnter First City: ");
    scanf(" %[^\n]", cityA);
    printf("Enter Second City: ");
    scanf(" %[^\n]", cityB);

    int u = getCityIndex(cityA);
    int v = getCityIndex(cityB);

    if (u == -1 || v == -1) {
        printf("One or both cities not found in graph.\n");
        return;
    }

    int visited[MAX_CITIES] = {0};
    dfs(u, visited);

    if (visited[v]) {
        printf("\nResult: YES, '%s' and '%s' are connected via road.\n", cityA, cityB);
    } else {
        printf("\nResult: NO, '%s' and '%s' are NOT connected via road.\n", cityA, cityB);
    }
}

int main() {
    int choice;

    while (1) {
        printf("\n========= CITY CONNECTIVITY GRAPH MENU =========\n");
        printf("1. Create City Road Graph\n");
        printf("2. Display Graph (Adjacency Matrix)\n");
        printf("3. Print Reachable Cities from a Given City\n");
        printf("4. Check if Two Cities are Connected\n");
        printf("5. Exit\n");
        printf("Enter your choice (1-5): ");

        if (scanf("%d", &choice) != 1) {
            printf("Invalid input! Exiting.\n");
            break;
        }

        switch (choice) {
            case 1:
                createGraph();
                break;
            case 2:
                displayGraph();
                break;
            case 3:
                printReachableCities();
                break;
            case 4:
                checkConnection();
                break;
            case 5:
                printf("Exiting system. Goodbye!\n");
                return 0;
            default:
                printf("Invalid option! Select between 1 and 5.\n");
        }
    }

    return 0;
}
