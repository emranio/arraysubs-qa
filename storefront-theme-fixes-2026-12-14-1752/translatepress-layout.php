<?php
if (home_url() !== 'http://localhost:10013' || DB_HOST !== 'localhost') exit(1);
$name = 'trp_language_switcher_settings';
$settings = get_option($name, []);
if (!isset($settings['floater']['layoutCustomizer'])) exit(2);
$previous = $settings['floater'];
$marker = '/* Storefront footer placement */';
if (str_contains($previous['customCss'] ?? '', $marker)) exit(0);
$backup = [
    'enableCustomCss' => $previous['enableCustomCss'] ?? false,
    'customCss' => $previous['customCss'] ?? '',
];
file_put_contents(__DIR__ . '/translatepress-before.json', wp_json_encode($backup));
$custom = <<<'CSS'
/* Storefront footer placement */
body:is(.woocommerce, .woocommerce-page) nav.trp-floating-switcher {
    position: static;
    inset: auto;
    inline-size: fit-content;
    max-inline-size: calc(100% - 2rem);
    margin: 1rem;
    margin-inline-start: auto;
}
CSS;
$settings['floater']['enableCustomCss'] = true;
$settings['floater']['customCss'] = trim($backup['customCss'] . PHP_EOL . $custom);
update_option($name, $settings);
echo "TranslatePress storefront switcher now sits in the footer.\n";
