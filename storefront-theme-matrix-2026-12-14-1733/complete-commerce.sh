function run_commerce {
 local slug="$1"
 shift
 node "$qa_run/commerce.cjs" "$slug" "$@" >> "$qa_run/results/$slug/commerce.log" 2>&1
 printf '%s recheck status=%d\n' "$slug" "$?" | tee -a "$qa_run/results/rechecks.log"
}
function run_actual_classic {
 local slug="$1" setup="$2"
 if localwp eval-file "$qa_run/$setup"; then
  node "$qa_run/astra-contrast.cjs" "$slug" > "$qa_run/results/$slug/commerce-classic-configured.log" 2>&1
  printf '%s configured classic status=%d\n' "$slug" "$?" | tee -a "$qa_run/results/rechecks.log"
  localwp eval-file "$qa_run/$setup"
 fi
}
for slug in twentytwentyfive astra kadence blocksy; do
 if ! localwp theme activate "$slug"; then continue; fi
 run_commerce "$slug" blocks-only
 if [[ "$slug" == astra ]]; then run_actual_classic astra astra-layout.php; fi
done
if [[ $(localwp theme list --status=active --field=name) == blocksy ]]; then run_actual_classic blocksy classic-cart-setting.php; fi
for slug in oceanwp neve; do
 if localwp theme activate "$slug"; then run_actual_classic "$slug" classic-cart-setting.php; fi
done
localwp theme activate twentytwentyfive
