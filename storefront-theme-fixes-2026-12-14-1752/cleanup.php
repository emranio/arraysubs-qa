<?php
if (home_url() !== 'http://localhost:10013' || DB_HOST !== 'localhost') exit(1);
$fixture = json_decode(file_get_contents(__DIR__ . '/fixtures.private'), true);
$page = (int) $fixture['page'];
$customer = get_user_by('id', (int) $fixture['test_customer']);
if (get_post_field('post_name', $page) !== 'arraysubs-fix-cart-qa'
    || !$customer || !str_starts_with($customer->user_login, 'arraysubs-ui-qa-')) {
    exit(2);
}
update_option('woocommerce_cart_page_id', (int) $fixture['original_cart']);
foreach ($fixture['auth'] as $user => $auth) {
    WP_Session_Tokens::get_instance((int) $user)->destroy($auth['token']);
}
require_once ABSPATH . 'wp-admin/includes/user.php';
wp_delete_user($customer->ID);
wp_delete_post($page, true);
echo 'Verified Cart option restored to ' . wc_get_page_id('cart') . PHP_EOL;
echo 'Deleted temporary cart page and customer and revoked both isolated sessions.' . PHP_EOL;
