<?php
if (home_url() !== 'http://localhost:10013' || get_stylesheet() !== 'astra') exit(1);
$snapshot = __DIR__ . '/astra-overrides.private';
$keys = ['header-desktop-items','header-mobile-items','woo-header-cart-click-action','responsive-cart-click-action'];
if (file_exists($snapshot)) {
    $old = unserialize(file_get_contents($snapshot), ['allowed_classes' => false]);
    $astra = get_option(ASTRA_THEME_SETTINGS, []);
    foreach ($keys as $key) {
        if (array_key_exists($key, $old['astra'])) $astra[$key] = $old['astra'][$key];
        else unset($astra[$key]);
    }
    update_option(ASTRA_THEME_SETTINGS, $astra);
    update_option('woocommerce_cart_page_id', $old['cart']);
    unlink($snapshot);
    echo "Restored Astra and WooCommerce cart configuration\n";
    return;
}
$cart_id = (int) trim(file_get_contents(__DIR__ . '/reference-page-id.private'));
if (get_post_field('post_name', $cart_id) !== 'storefront-theme-qa-1733') exit(2);
$old = [
    'astra' => array_intersect_key(get_option(ASTRA_THEME_SETTINGS, []), array_fill_keys($keys, true)),
    'cart' => get_option('woocommerce_cart_page_id')
];
file_put_contents($snapshot, serialize($old));
$desktop = astra_get_option('header-desktop-items', []);
$mobile = astra_get_option('header-mobile-items', []);
foreach ([['header-desktop-items', $desktop], ['header-mobile-items', $mobile]] as [$key, $layout]) {
    if (!in_array('woo-cart', $layout['primary']['primary_right'], true)) $layout['primary']['primary_right'][] = 'woo-cart';
    astra_update_option($key, $layout);
}
astra_update_option('woo-header-cart-click-action', 'flyout');
astra_update_option('responsive-cart-click-action', 'flyout');
update_option('woocommerce_cart_page_id', $cart_id);
echo "Configured Astra flyout and mapped WooCommerce Cart to the temporary classic cart page\n";
