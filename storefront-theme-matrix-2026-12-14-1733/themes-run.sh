function visual_theme {
 local slug="$1"
 if ! localwp theme activate "$slug"; then return 1; fi
 if [[ "$slug" == kadence ]]; then localwp eval-file "$qa_run/kadence-cart.php" || return 1; fi
 mkdir -p "$qa_run/results/$slug"
 local log_dir="$qa_run/results/$slug"
 node "$qa_run/products.cjs" "$slug" > "$log_dir/products.log" 2>&1 &
 local prod=$!
 node "$qa_run/account.cjs" "$slug" > "$log_dir/account.log" 2>&1 &
 local account=$!
 node "$qa_run/commerce.cjs" "$slug" > "$log_dir/commerce.log" 2>&1 &
 local commerce=$!
 wait "$prod"; local prod_code=$?
 wait "$account"; local account_code=$?
 wait "$commerce"; local commerce_code=$?
 printf '%s products=%d account=%d commerce=%d\n' "$slug" "$prod_code" "$account_code" "$commerce_code" | tee -a "$qa_run/results/runner.log"
}
