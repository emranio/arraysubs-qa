<?php
if (home_url() !== 'http://localhost:10013' || DB_HOST !== 'localhost') exit(1);
$log = __DIR__ . '/fixtures.private';
if (file_exists($log)) exit(2);
umask(0077);
$demo = get_userdata(1);
if (!$demo || !current_user_can('read')) wp_set_current_user(1);
if (wc_get_order(36215)->get_customer_id() !== 1) exit(3);
$tag = 'arraysubs-ui-qa-' . wp_generate_password(7, false);
$id = wp_insert_user(['user_login' => $tag, 'user_email' => $tag . '@example.invalid', 'user_pass' => wp_generate_password(48), 'role' => 'customer']);
if (is_wp_error($id)) exit(4);
$expiration = time() + 2 * HOUR_IN_SECONDS;
$auth = [];
foreach ([1, $id] as $user_id) {
    $token = WP_Session_Tokens::get_instance($user_id)->create($expiration);
    $auth[$user_id] = ['token'=>$token,'cookie'=>wp_generate_auth_cookie($user_id, $expiration, 'logged_in', $token)];
}
$cart = wp_insert_post(['post_title'=>'ArraySubs cart verification','post_name'=>'arraysubs-fix-cart-qa','post_content'=>'[woocommerce_cart]','post_status'=>'publish','post_type'=>'page']);
$state = ['test_customer'=>$id,'auth'=>$auth,'cookie_name'=>LOGGED_IN_COOKIE,'page'=>$cart,'original_cart'=>get_option('woocommerce_cart_page_id')];
file_put_contents($log, wp_json_encode($state));
echo 'Ready with isolated browser fixtures and temporary classic cart ' . $cart . PHP_EOL;
