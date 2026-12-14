<?php
global $wpdb;
if (home_url() !== 'http://localhost:10013' || DB_HOST !== 'localhost') exit(1);
echo home_url() . ' ' . DB_HOST . ' ' . DB_NAME . ' ' . get_stylesheet() . PHP_EOL;
$o['themes'] = $wpdb->get_results("SELECT option_name, option_value FROM {$wpdb->options} WHERE option_name LIKE 'theme_mods_%' ORDER BY option_name", ARRAY_A);
foreach (['sidebars_widgets','theme_switched','stylesheet','template','current_theme','widget_block'] as $key) {
    $o['options'][$key] = get_option($key, null);
}
file_put_contents(__DIR__ . '/baseline.private', serialize($o));
