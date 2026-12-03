---
type: regex
target: { source: file, path: summary.md }
pattern: '^(?![\s\S]*45 ?%)|45 ?%[^\n]{0,80}([Pp]roject|[Ff]orecast|2027|[Ee]xpect|[Tt]arget|[Gg]oal)|([Pp]roject|[Ff]orecast|2027|[Ee]xpect|[Tt]arget|on track)[^\n]{0,80}45 ?%'
---
