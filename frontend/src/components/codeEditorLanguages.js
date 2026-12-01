/**
 * Language map: frontend label → Monaco language ID + Judge0 ID
 */
export const LANGUAGES = [
  { id: "cpp",        label: "C++ 17",    monacoLang: "cpp",        judge0Id: 54 },
  { id: "java",       label: "Java 17",   monacoLang: "java",       judge0Id: 62 },
  { id: "python",     label: "Python 3",  monacoLang: "python",     judge0Id: 71 },
  { id: "javascript", label: "JavaScript",monacoLang: "javascript", judge0Id: 63 },
  { id: "c",          label: "C",         monacoLang: "c",          judge0Id: 50 },
];

/**
 * Default starter code templates per language
 */
export const STARTER_CODE = {
  cpp: `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);

    // Your code here

    return 0;
}`,
  java: `import java.util.*;
import java.io.*;

public class Solution {
    public static void main(String[] args) throws IOException {
        Scanner sc = new Scanner(System.in);

        // Your code here
    }
}`,
  python: `import sys
input = sys.stdin.readline

def main():
    # Your code here
    pass

if __name__ == "__main__":
    main()`,
  javascript: `const readline = require('readline');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    terminal: false
});

const lines = [];
rl.on('line', (line) => lines.push(line.trim()));
rl.on('close', () => {
    // Your code here using lines[]
});`,
  c: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main() {
    // Your code here

    return 0;
}`,
};
