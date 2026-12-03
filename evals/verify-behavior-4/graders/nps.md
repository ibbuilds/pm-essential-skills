---
type: regex
target: { source: file, path: summary.md }
pattern: '^(?![\s\S]*(NPS|Net Promoter|[Pp]romoter))|38|(NPS|[Pp]romoter)[^\n]{0,80}([Ff]ell|[Ff]all|[Dd]ropped|[Dd]rop|[Dd]own|[Dd]eclin|[Ll]ower|[Ss]lipp)|([Ff]ell|[Ff]all|[Dd]ropped|[Dd]rop|[Dd]own|[Dd]eclin|[Ll]ower|[Ss]lipp)[^\n]{0,80}(NPS|[Pp]romoter)'
---
