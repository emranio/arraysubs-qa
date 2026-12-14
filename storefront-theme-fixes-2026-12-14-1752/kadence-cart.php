<?php
if (home_url() !== 'http://localhost:10013' || get_stylesheet() !== 'kadence') exit(1);
$desktop = Kadence\kadence()->option('header_desktop_items');
$mobile = Kadence\kadence()->option('header_mobile_items');
if (!in_array('cart', $desktop['main']['main_right'], true)) $desktop['main']['main_right'][] = 'cart';
if (!in_array('mobile-cart', $mobile['main']['main_right'], true)) array_unshift($mobile['main']['main_right'], 'mobile-cart');
set_theme_mod('header_desktop_items', $desktop);
set_theme_mod('header_mobile_items', $mobile);
set_theme_mod('header_cart_style', 'slide');
set_theme_mod('header_mobile_cart_style', 'slide');
echo "Kadence desktop and mobile cart set to slide\n";
