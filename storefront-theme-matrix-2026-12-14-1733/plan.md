# Storefront theme compatibility

LocalWP at http://localhost:10013 continues the local classic checkout theme check.

Run on December 14, 2026, 17:33–18:33 UTC+06:00. Reserve the final seven minutes for cleanup.

| Task | Scope |
|---|---|
| 1 | Install six WordPress.org themes and record original settings |
| 2 | Shop, product types, subscription options, box and bundle flows |
| 3 | Customer account routes, subscription views and action forms |
| 4 | Classic and block cart and checkout, theme and WooCommerce mini-carts |
| 5 | Review evidence, record issues and restore local settings |

Use desktop at 1440px and mobile at 390px. Sample 320px for narrow compatibility. Compare regular and subscription products, tiered and standard choices, variation selection, empty and mixed carts, classic and block checkout, and subscription states where fixtures permit. Exercise dialog forms and conditional steps. Use isolated, local browser sessions and test fixtures. Avoid real payment or account mutations on existing data.

Use WordPress.org packages and leave themes installed. Reactivate the original theme and verify original menu and widget settings after testing.

ArraySubs 2.1.4, ArraySubs Pro 1.3.3 and WooCommerce 11.1.2 were active. The original theme was Twenty Twenty-Five 1.5. New installs from the WordPress Theme Directory are Astra 4.14.4, Kadence 1.6.0.2, Blocksy 2.1.65, OceanWP 4.2.9, GeneratePress 3.6.1 and Neve 4.2.21.

The guest test uses Barista Classes (36177, six-month tier, quantity 2), Dog Treat Bundle (36188), and Balancing Toner (31442, quantity 3). Two temporary local pages isolate the classic cart shortcode and the WooCommerce Mini-Cart block so every theme can be tested even if its default header has no cart trigger. The test also checks native header carts where available. Payment and account credentials remain local to isolated test sessions.
