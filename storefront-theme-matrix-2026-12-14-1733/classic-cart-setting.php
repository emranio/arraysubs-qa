<?php
if (home_url() !== 'http://localhost:10013') exit(1);
$log = __DIR__ . '/cart-page-setting.private';
if (file_exists($log)) {
    update_option('woocommerce_cart_page_id', (int) trim(file_get_contents($log)));
    unlink($log);
    echo "WooCommerce Cart restored\n";
    return;
}
$id = (int) trim(file_get_contents(__DIR__ . '/reference-page-id.private'));
if (get_post_field('post_name', $id) !== 'storefront-theme-qa-1733') exit(2);
file_put_contents($log, get_option('woocommerce_cart_page_id'));
update_option('woocommerce_cart_page_id', $id);
echo "WooCommerce Cart mapped to temporary classic shortcode page\n";
