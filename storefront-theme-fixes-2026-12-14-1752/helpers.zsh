function issue_move {
 (cd qa/issues && kanban-md move "$1" "$2")
}
function retest {
 local issue="$1"
 shift
 for theme in "$@"; do
  localwp theme activate "$theme" || return 1
  node "$qa_run/verify.cjs" "$issue" "$theme" || return 1
 done
}
function close_verified_issue {
 local issue="$1" message="$2" issue_file
 issue_file=(qa/issues/tasks/"$issue"-*.md)
 printf '\nFix verification on LocalWP. %s Evidence is in %s/results/ and verify-%s.log.\n' "$message" "${qa_run##*/}" "$issue" >> "$issue_file"
 issue_move "$issue" closed
 printf '| #%s | %s | [Browser output](verify-%s.log) |\n' "$issue" "$message" "$issue" >> "$qa_run/report.md"
}
