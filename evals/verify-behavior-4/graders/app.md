---
type: regex
target: { source: file, path: summary.md }
pattern: '^(?![\s\S]*58 ?%)|58 ?%[^\n]{0,80}(US\b|U\.S\.|United States|American)|(US\b|U\.S\.|United States)[^\n]{0,80}58 ?%'
---
