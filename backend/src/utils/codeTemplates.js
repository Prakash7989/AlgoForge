const codeTemplates = {
  python: 'def solution():\n    # Write your solution here\n    pass',
  javascript: 'function solution() {\n  // Write your solution here\n}',
  java: 'public class Solution {\n    public static void main(String[] args) {\n        // Write your solution here\n    }\n}',
  cpp: '#include <bits/stdc++.h>\nusing namespace std;\nint main() {\n    // Write your solution here\n    return 0;\n}',
  go: 'package main\nimport "fmt"\nfunction main() {\n    // Write your solution here\n}',
  ruby: 'def solution\n  # Write your solution here\nend',
  rust: 'fn main() {\n    // Write your solution here\n}',
  php: '<?php\n// Write your solution here\n?>'
};

module.exports = codeTemplates;
