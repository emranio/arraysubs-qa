<?php
if (home_url() !== 'http://localhost:10013' || DB_HOST !== 'localhost') exit(1);
$baseline = unserialize(file_get_contents(__DIR__ . '/baseline.private'), ['allowed_classes' => false]);
if (get_stylesheet() !== $baseline['options']['stylesheet']) {
    echo "Original theme is not active\n";
    exit(2);
}
$originalThemes = [];
foreach ($baseline['themes'] as $entry) {
    $originalThemes[$entry['option_name']] = maybe_unserialize($entry['option_value']);
}
$allowed = ['wp_classic_sidebars','sidebars_widgets','nav_menu_locations'];
foreach ($originalThemes as $option => $expected) {
    $current = get_option($option, []);
    if ($current === $expected) continue;
    $restored = $current;
    foreach ($allowed as $name) {
        if ($name === 'nav_menu_locations' && !empty($current[$name]) && ($current[$name] !== ($expected[$name] ?? []))) continue;
        if (array_key_exists($name, $expected)) $restored[$name] = $expected[$name];
        else unset($restored[$name]);
    }
    if ($restored !== $current) update_option($option, $restored);
    if (array_diff_key($restored, array_fill_keys($allowed, true)) !== array_diff_key($expected, array_fill_keys($allowed, true))) {
        echo 'Kept unrelated setting edits in ' . $option . PHP_EOL;
    }
}
$oldWidgets = $baseline['options']['sidebars_widgets'];
$widgets = get_option('sidebars_widgets');
if (is_array($widgets)) {
    foreach (array_diff_key($widgets, $oldWidgets) as $sidebar => $items) {
        if ($items === []) unset($widgets[$sidebar]);
    }
    if ($widgets === $oldWidgets) update_option('sidebars_widgets', $oldWidgets);
    else echo "Widget mapping needs review\n";
}
$kadence = get_option('theme_mods_kadence', []);
foreach (['header_desktop_items'=>'cart', 'header_mobile_items'=>'mobile-cart'] as $key=>$item) {
    if (isset($kadence[$key]['main']['main_right'])) {
        $kadence[$key]['main']['main_right'] = array_values(array_diff($kadence[$key]['main']['main_right'], [$item]));
    }
}
foreach (['header_cart_style','header_mobile_cart_style'] as $key) {
    if (($kadence[$key] ?? '') === 'slide') unset($kadence[$key]);
}
if (get_option('theme_mods_kadence', []) !== $kadence) update_option('theme_mods_kadence', $kadence);
foreach ($baseline['options'] as $option=>$expected) {
    if (get_option($option, null) !== $expected) echo "Option difference remains: {$option}\n";
}
foreach ($originalThemes as $option=>$expected) {
    if (get_option($option, null) !== $expected) echo "Theme option difference remains: {$option}\n";
}
echo "Active theme " . get_stylesheet() . PHP_EOL;
echo "Cart page " . wc_get_page_id('cart') . PHP_EOL;
