<?php
if (home_url() !== 'http://localhost:10013') exit(1);
$fixture = json_decode(file_get_contents(__DIR__ . '/fixtures.private'), true);
if (get_post_field('post_name', $fixture['page']) !== 'arraysubs-fix-cart-qa') exit(2);
$to_classic = ($args[0] ?? '') === 'classic';
update_option('woocommerce_cart_page_id', (int) $fixture[$to_classic ? 'page' : 'original_cart']);
echo 'Configured Cart page ' . wc_get_page_id('cart') . PHP_EOL;
