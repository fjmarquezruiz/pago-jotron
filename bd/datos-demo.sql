-- =====================================================================
-- Pago de Jotrón · Datos de demostración (A13)
-- Se lanza sobre una base que ya tiene el seed (pnpm db:seed).
-- SOLO AÑADE Y ACTUALIZA: no borra ni crea tablas.
--
-- Qué hace:
--   * 6 pedidos de user@jotron.com (4 con envío y 2 con recogida en bodega).
--   * Cambios de la editora en el catálogo, con su registro de actividad.
--   * 3 vinos con «¡NUEVO!».
--   * 15 vinos más para el catálogo.
--   * Las fotos de las 23 fichas (ya subidas a Cloudinary).
--
-- Se puede relanzar: no duplica nada y solo renueva las fechas, para que los
-- pedidos no pasen a Bloqueado (15 días) ni caduque el «¡NUEVO!» (30 días).
--
-- En TiDB Cloud: elige la base de la tienda, selecciona todo y ejecuta.
-- =====================================================================

SET NAMES utf8mb4;
SET time_zone = '+00:00';

START TRANSACTION;

SET @cliente := (SELECT user_id FROM users WHERE email = 'user@jotron.com');
SET @editor := (SELECT user_id FROM users WHERE email = 'editor@jotron.com');
SET @admin := (SELECT user_id FROM users WHERE email = 'admin@jotron.com');
SET @motivo := (SELECT MIN(cancellation_type_id) FROM cancellation_types WHERE description = 'El cliente decidió cancelar el pedido antes de que se enviara.');

-- ¿Ya se cargaron? Lo sé por la dirección de facturación de demostración.
SET @ya := (SELECT COUNT(*) FROM addresses WHERE user_id = @cliente AND street_name = 'Larios' AND number = '12' AND floor = '2º B' AND address_type = 'Facturación');

-- Solo sigo si están las cuentas, los envíos, los estados y los productos que uso.
SET @ok := (@ya = 0
    AND @cliente IS NOT NULL
    AND @editor IS NOT NULL
    AND @admin IS NOT NULL
    AND @motivo IS NOT NULL
    AND (SELECT COUNT(*) FROM shipping_types WHERE name IN ('Envío estándar', 'Envío exprés 24 h', 'Recogida en bodega')) = 3
    AND (SELECT COUNT(*) FROM order_statuses WHERE name IN ('Confirmado', 'En proceso', 'Preparado', 'Enviado', 'Anulado')) = 5
    AND (SELECT v.variant_id FROM product_variants v JOIN products p ON p.product_id = v.product_id WHERE p.slug = 'alvear-fino-cb' AND v.capacity = 750 LIMIT 1) IS NOT NULL
    AND (SELECT v.variant_id FROM product_variants v JOIN products p ON p.product_id = v.product_id WHERE p.slug = 'cortijo-los-aguilares-pinot-noir-2022' AND v.capacity = 750 LIMIT 1) IS NOT NULL
    AND (SELECT v.variant_id FROM product_variants v JOIN products p ON p.product_id = v.product_id WHERE p.slug = 'jotron-moscatel-dulce-2022' AND v.capacity = 500 LIMIT 1) IS NOT NULL
    AND (SELECT v.variant_id FROM product_variants v JOIN products p ON p.product_id = v.product_id WHERE p.slug = 'jotron-tinto-roble-2023' AND v.capacity = 750 LIMIT 1) IS NOT NULL
    AND (SELECT v.variant_id FROM product_variants v JOIN products p ON p.product_id = v.product_id WHERE p.slug = 'lustau-san-emilio-pedro-ximenez' AND v.capacity = 750 LIMIT 1) IS NOT NULL
    AND (SELECT v.variant_id FROM product_variants v JOIN products p ON p.product_id = v.product_id WHERE p.slug = 'pasas-de-malaga-jotron-2025' AND v.capacity = 500 LIMIT 1) IS NOT NULL
    AND (SELECT v.variant_id FROM product_variants v JOIN products p ON p.product_id = v.product_id WHERE p.slug = 'pasas-de-malaga-jotron-2025' AND v.capacity = 1000 LIMIT 1) IS NOT NULL
    AND (SELECT v.variant_id FROM product_variants v JOIN products p ON p.product_id = v.product_id WHERE p.slug = 'solear-manzanilla' AND v.capacity = 750 LIMIT 1) IS NOT NULL
    AND (SELECT v.variant_id FROM product_variants v JOIN products p ON p.product_id = v.product_id WHERE p.slug = 'tio-pepe-fino' AND v.capacity = 750 LIMIT 1) IS NOT NULL);

-- Direcciones de user@
INSERT INTO addresses (user_id, recipient_name, phone, street_type, street_name, number, floor, postal_code, city, province, address_type)
SELECT @cliente, 'Cliente Demo', '600000000', 'Calle', 'Larios', '12', '2º B', '29005', 'Málaga', 'Málaga', 'Envío' FROM DUAL WHERE @ok;
INSERT INTO addresses (user_id, recipient_name, phone, street_type, street_name, number, floor, postal_code, city, province, address_type)
SELECT @cliente, 'Cliente Demo', '600000000', 'Calle', 'Larios', '12', '2º B', '29005', 'Málaga', 'Málaga', 'Facturación' FROM DUAL WHERE @ok;
SET @envio := (SELECT MAX(address_id) FROM addresses WHERE user_id = @cliente AND street_name = 'Larios' AND number = '12' AND floor = '2º B' AND address_type = 'Envío');
SET @factura := (SELECT MAX(address_id) FROM addresses WHERE user_id = @cliente AND street_name = 'Larios' AND number = '12' AND floor = '2º B' AND address_type = 'Facturación');

-- Pedido 1: Enviado, envío estándar
INSERT INTO orders (user_id, shipping_address_id, billing_address_id, payment_method, shipping_type_id, shipping_cost, total, status_id, status_updated_at, cancelled_by, cancellation_type_id, created_at, shipping_date)
SELECT @cliente, @envio, @envio, 'Tarjeta', shipping_type_id, cost, 0, (SELECT status_id FROM order_statuses WHERE name = 'Enviado'), NOW() - INTERVAL 160 HOUR, NULL, NULL, NOW() - INTERVAL 216 HOUR, DATE(NOW() - INTERVAL 160 HOUR)
FROM shipping_types WHERE name = 'Envío estándar' AND @ok;
SET @o1 := LAST_INSERT_ID();
INSERT INTO order_products (order_id, variant_id, quantity, unit_price, tax_rate)
SELECT @o1, v.variant_id, 3, v.price, t.tax_rate FROM product_variants v
JOIN products p ON p.product_id = v.product_id JOIN typologies t ON t.typology_id = p.typology_id
WHERE p.slug = 'jotron-tinto-roble-2023' AND v.capacity = 750 AND @ok;
UPDATE product_variants v JOIN products p ON p.product_id = v.product_id SET v.stock = GREATEST(v.stock - 3, 0)
WHERE p.slug = 'jotron-tinto-roble-2023' AND v.capacity = 750 AND @ok;
INSERT INTO order_products (order_id, variant_id, quantity, unit_price, tax_rate)
SELECT @o1, v.variant_id, 2, v.price, t.tax_rate FROM product_variants v
JOIN products p ON p.product_id = v.product_id JOIN typologies t ON t.typology_id = p.typology_id
WHERE p.slug = 'pasas-de-malaga-jotron-2025' AND v.capacity = 500 AND @ok;
UPDATE product_variants v JOIN products p ON p.product_id = v.product_id SET v.stock = GREATEST(v.stock - 2, 0)
WHERE p.slug = 'pasas-de-malaga-jotron-2025' AND v.capacity = 500 AND @ok;
UPDATE orders SET total = shipping_cost + (SELECT SUM(quantity * unit_price) FROM order_products WHERE order_id = @o1) WHERE order_id = @o1 AND @ok;
INSERT INTO audit_logs (user_id, action, logged_at, details)
SELECT @admin, CONCAT('Pedido PJ-', @o1, ': Confirmado → En proceso'), NOW() - INTERVAL 200 HOUR, CONCAT('pedido ', @o1, ' de la cuenta ', @cliente, '; lo cambia Administrador (cuenta ', @admin, ')') FROM DUAL WHERE @ok;
INSERT INTO audit_logs (user_id, action, logged_at, details)
SELECT @admin, CONCAT('Pedido PJ-', @o1, ': En proceso → Preparado'), NOW() - INTERVAL 180 HOUR, CONCAT('pedido ', @o1, ' de la cuenta ', @cliente, '; lo cambia Administrador (cuenta ', @admin, ')') FROM DUAL WHERE @ok;
INSERT INTO audit_logs (user_id, action, logged_at, details)
SELECT @admin, CONCAT('Pedido PJ-', @o1, ': Preparado → Enviado'), NOW() - INTERVAL 160 HOUR, CONCAT('pedido ', @o1, ' de la cuenta ', @cliente, '; lo cambia Administrador (cuenta ', @admin, ')') FROM DUAL WHERE @ok;

-- Pedido 2: Enviado, envío exprés 24 h
INSERT INTO orders (user_id, shipping_address_id, billing_address_id, payment_method, shipping_type_id, shipping_cost, total, status_id, status_updated_at, cancelled_by, cancellation_type_id, created_at, shipping_date)
SELECT @cliente, @envio, @envio, 'Tarjeta', shipping_type_id, cost, 0, (SELECT status_id FROM order_statuses WHERE name = 'Enviado'), NOW() - INTERVAL 96 HOUR, NULL, NULL, NOW() - INTERVAL 144 HOUR, DATE(NOW() - INTERVAL 96 HOUR)
FROM shipping_types WHERE name = 'Envío exprés 24 h' AND @ok;
SET @o2 := LAST_INSERT_ID();
INSERT INTO order_products (order_id, variant_id, quantity, unit_price, tax_rate)
SELECT @o2, v.variant_id, 2, v.price, t.tax_rate FROM product_variants v
JOIN products p ON p.product_id = v.product_id JOIN typologies t ON t.typology_id = p.typology_id
WHERE p.slug = 'tio-pepe-fino' AND v.capacity = 750 AND @ok;
UPDATE product_variants v JOIN products p ON p.product_id = v.product_id SET v.stock = GREATEST(v.stock - 2, 0)
WHERE p.slug = 'tio-pepe-fino' AND v.capacity = 750 AND @ok;
INSERT INTO order_products (order_id, variant_id, quantity, unit_price, tax_rate)
SELECT @o2, v.variant_id, 2, v.price, t.tax_rate FROM product_variants v
JOIN products p ON p.product_id = v.product_id JOIN typologies t ON t.typology_id = p.typology_id
WHERE p.slug = 'solear-manzanilla' AND v.capacity = 750 AND @ok;
UPDATE product_variants v JOIN products p ON p.product_id = v.product_id SET v.stock = GREATEST(v.stock - 2, 0)
WHERE p.slug = 'solear-manzanilla' AND v.capacity = 750 AND @ok;
UPDATE orders SET total = shipping_cost + (SELECT SUM(quantity * unit_price) FROM order_products WHERE order_id = @o2) WHERE order_id = @o2 AND @ok;
INSERT INTO audit_logs (user_id, action, logged_at, details)
SELECT @admin, CONCAT('Pedido PJ-', @o2, ': Confirmado → En proceso'), NOW() - INTERVAL 130 HOUR, CONCAT('pedido ', @o2, ' de la cuenta ', @cliente, '; lo cambia Administrador (cuenta ', @admin, ')') FROM DUAL WHERE @ok;
INSERT INTO audit_logs (user_id, action, logged_at, details)
SELECT @admin, CONCAT('Pedido PJ-', @o2, ': En proceso → Preparado'), NOW() - INTERVAL 110 HOUR, CONCAT('pedido ', @o2, ' de la cuenta ', @cliente, '; lo cambia Administrador (cuenta ', @admin, ')') FROM DUAL WHERE @ok;
INSERT INTO audit_logs (user_id, action, logged_at, details)
SELECT @admin, CONCAT('Pedido PJ-', @o2, ': Preparado → Enviado'), NOW() - INTERVAL 96 HOUR, CONCAT('pedido ', @o2, ' de la cuenta ', @cliente, '; lo cambia Administrador (cuenta ', @admin, ')') FROM DUAL WHERE @ok;

-- Pedido 3: Anulado, envío estándar
INSERT INTO orders (user_id, shipping_address_id, billing_address_id, payment_method, shipping_type_id, shipping_cost, total, status_id, status_updated_at, cancelled_by, cancellation_type_id, created_at, shipping_date)
SELECT @cliente, @envio, @envio, 'Tarjeta', shipping_type_id, cost, 0, (SELECT status_id FROM order_statuses WHERE name = 'Anulado'), NOW() - INTERVAL 110 HOUR, 'Cliente', @motivo, NOW() - INTERVAL 120 HOUR, NULL
FROM shipping_types WHERE name = 'Envío estándar' AND @ok;
SET @o3 := LAST_INSERT_ID();
INSERT INTO order_products (order_id, variant_id, quantity, unit_price, tax_rate)
SELECT @o3, v.variant_id, 1, v.price, t.tax_rate FROM product_variants v
JOIN products p ON p.product_id = v.product_id JOIN typologies t ON t.typology_id = p.typology_id
WHERE p.slug = 'lustau-san-emilio-pedro-ximenez' AND v.capacity = 750 AND @ok;
UPDATE orders SET total = shipping_cost + (SELECT SUM(quantity * unit_price) FROM order_products WHERE order_id = @o3) WHERE order_id = @o3 AND @ok;
INSERT INTO audit_logs (user_id, action, logged_at, details)
SELECT @cliente, CONCAT('Pedido PJ-', @o3, ': Confirmado → Anulado'), NOW() - INTERVAL 110 HOUR, CONCAT('pedido ', @o3, ' de la cuenta ', @cliente, '; lo cambia Cliente (cuenta ', @cliente, ')', '; motivo ', @motivo) FROM DUAL WHERE @ok;

-- Pedido 4: Preparado, recogida en bodega
INSERT INTO orders (user_id, shipping_address_id, billing_address_id, payment_method, shipping_type_id, shipping_cost, total, status_id, status_updated_at, cancelled_by, cancellation_type_id, created_at, shipping_date)
SELECT @cliente, NULL, @factura, 'Tarjeta', shipping_type_id, cost, 0, (SELECT status_id FROM order_statuses WHERE name = 'Preparado'), NOW() - INTERVAL 40 HOUR, NULL, NULL, NOW() - INTERVAL 72 HOUR, NULL
FROM shipping_types WHERE name = 'Recogida en bodega' AND @ok;
SET @o4 := LAST_INSERT_ID();
INSERT INTO order_products (order_id, variant_id, quantity, unit_price, tax_rate)
SELECT @o4, v.variant_id, 2, v.price, t.tax_rate FROM product_variants v
JOIN products p ON p.product_id = v.product_id JOIN typologies t ON t.typology_id = p.typology_id
WHERE p.slug = 'jotron-moscatel-dulce-2022' AND v.capacity = 500 AND @ok;
UPDATE product_variants v JOIN products p ON p.product_id = v.product_id SET v.stock = GREATEST(v.stock - 2, 0)
WHERE p.slug = 'jotron-moscatel-dulce-2022' AND v.capacity = 500 AND @ok;
INSERT INTO order_products (order_id, variant_id, quantity, unit_price, tax_rate)
SELECT @o4, v.variant_id, 1, v.price, t.tax_rate FROM product_variants v
JOIN products p ON p.product_id = v.product_id JOIN typologies t ON t.typology_id = p.typology_id
WHERE p.slug = 'pasas-de-malaga-jotron-2025' AND v.capacity = 1000 AND @ok;
UPDATE product_variants v JOIN products p ON p.product_id = v.product_id SET v.stock = GREATEST(v.stock - 1, 0)
WHERE p.slug = 'pasas-de-malaga-jotron-2025' AND v.capacity = 1000 AND @ok;
UPDATE orders SET total = shipping_cost + (SELECT SUM(quantity * unit_price) FROM order_products WHERE order_id = @o4) WHERE order_id = @o4 AND @ok;
INSERT INTO audit_logs (user_id, action, logged_at, details)
SELECT @admin, CONCAT('Pedido PJ-', @o4, ': Confirmado → En proceso'), NOW() - INTERVAL 60 HOUR, CONCAT('pedido ', @o4, ' de la cuenta ', @cliente, '; lo cambia Administrador (cuenta ', @admin, ')') FROM DUAL WHERE @ok;
INSERT INTO audit_logs (user_id, action, logged_at, details)
SELECT @admin, CONCAT('Pedido PJ-', @o4, ': En proceso → Preparado'), NOW() - INTERVAL 40 HOUR, CONCAT('pedido ', @o4, ' de la cuenta ', @cliente, '; lo cambia Administrador (cuenta ', @admin, ')') FROM DUAL WHERE @ok;

-- Pedido 5: En proceso, envío estándar
INSERT INTO orders (user_id, shipping_address_id, billing_address_id, payment_method, shipping_type_id, shipping_cost, total, status_id, status_updated_at, cancelled_by, cancellation_type_id, created_at, shipping_date)
SELECT @cliente, @envio, @envio, 'Tarjeta', shipping_type_id, cost, 0, (SELECT status_id FROM order_statuses WHERE name = 'En proceso'), NOW() - INTERVAL 30 HOUR, NULL, NULL, NOW() - INTERVAL 48 HOUR, NULL
FROM shipping_types WHERE name = 'Envío estándar' AND @ok;
SET @o5 := LAST_INSERT_ID();
INSERT INTO order_products (order_id, variant_id, quantity, unit_price, tax_rate)
SELECT @o5, v.variant_id, 1, v.price, t.tax_rate FROM product_variants v
JOIN products p ON p.product_id = v.product_id JOIN typologies t ON t.typology_id = p.typology_id
WHERE p.slug = 'cortijo-los-aguilares-pinot-noir-2022' AND v.capacity = 750 AND @ok;
UPDATE product_variants v JOIN products p ON p.product_id = v.product_id SET v.stock = GREATEST(v.stock - 1, 0)
WHERE p.slug = 'cortijo-los-aguilares-pinot-noir-2022' AND v.capacity = 750 AND @ok;
INSERT INTO order_products (order_id, variant_id, quantity, unit_price, tax_rate)
SELECT @o5, v.variant_id, 2, v.price, t.tax_rate FROM product_variants v
JOIN products p ON p.product_id = v.product_id JOIN typologies t ON t.typology_id = p.typology_id
WHERE p.slug = 'alvear-fino-cb' AND v.capacity = 750 AND @ok;
UPDATE product_variants v JOIN products p ON p.product_id = v.product_id SET v.stock = GREATEST(v.stock - 2, 0)
WHERE p.slug = 'alvear-fino-cb' AND v.capacity = 750 AND @ok;
UPDATE orders SET total = shipping_cost + (SELECT SUM(quantity * unit_price) FROM order_products WHERE order_id = @o5) WHERE order_id = @o5 AND @ok;
INSERT INTO audit_logs (user_id, action, logged_at, details)
SELECT @admin, CONCAT('Pedido PJ-', @o5, ': Confirmado → En proceso'), NOW() - INTERVAL 30 HOUR, CONCAT('pedido ', @o5, ' de la cuenta ', @cliente, '; lo cambia Administrador (cuenta ', @admin, ')') FROM DUAL WHERE @ok;

-- Pedido 6: Confirmado, recogida en bodega
INSERT INTO orders (user_id, shipping_address_id, billing_address_id, payment_method, shipping_type_id, shipping_cost, total, status_id, status_updated_at, cancelled_by, cancellation_type_id, created_at, shipping_date)
SELECT @cliente, NULL, @factura, 'Tarjeta', shipping_type_id, cost, 0, (SELECT status_id FROM order_statuses WHERE name = 'Confirmado'), NOW() - INTERVAL 1 HOUR, NULL, NULL, NOW() - INTERVAL 1 HOUR, NULL
FROM shipping_types WHERE name = 'Recogida en bodega' AND @ok;
SET @o6 := LAST_INSERT_ID();
INSERT INTO order_products (order_id, variant_id, quantity, unit_price, tax_rate)
SELECT @o6, v.variant_id, 6, v.price, t.tax_rate FROM product_variants v
JOIN products p ON p.product_id = v.product_id JOIN typologies t ON t.typology_id = p.typology_id
WHERE p.slug = 'jotron-tinto-roble-2023' AND v.capacity = 750 AND @ok;
UPDATE product_variants v JOIN products p ON p.product_id = v.product_id SET v.stock = GREATEST(v.stock - 6, 0)
WHERE p.slug = 'jotron-tinto-roble-2023' AND v.capacity = 750 AND @ok;
UPDATE orders SET total = shipping_cost + (SELECT SUM(quantity * unit_price) FROM order_products WHERE order_id = @o6) WHERE order_id = @o6 AND @ok;

-- Cambios de la editora, con el mismo formato que deja el panel
UPDATE product_variants v JOIN products p ON p.product_id = v.product_id SET v.stock = v.stock + 24
WHERE p.slug = 'jotron-tinto-roble-2023' AND v.capacity = 750 AND @ok;
INSERT INTO audit_logs (user_id, action, logged_at, details)
SELECT @editor, CONCAT('Producto ', product_id, ': presentaciones'), NOW() - INTERVAL 26 HOUR, CONCAT('«', name, '»; lo cambia Editor (cuenta ', @editor, ')')
FROM products WHERE slug = 'jotron-tinto-roble-2023' AND @ok;
UPDATE product_variants v JOIN products p ON p.product_id = v.product_id SET v.price = 12.50
WHERE p.slug = 'tio-pepe-fino' AND v.capacity = 750 AND @ok;
INSERT INTO audit_logs (user_id, action, logged_at, details)
SELECT @editor, CONCAT('Producto ', product_id, ': presentaciones'), NOW() - INTERVAL 20 HOUR, CONCAT('«', name, '»; lo cambia Editor (cuenta ', @editor, ')')
FROM products WHERE slug = 'tio-pepe-fino' AND @ok;
UPDATE products SET food_pairing = 'Postres de hojaldre, foie, quesos azules y helado de vainilla.' WHERE slug = 'jotron-moscatel-dulce-2022' AND @ok;
INSERT INTO audit_logs (user_id, action, logged_at, details)
SELECT @editor, CONCAT('Producto ', product_id, ': maridaje'), NOW() - INTERVAL 5 HOUR, CONCAT('«', name, '»; lo cambia Editor (cuenta ', @editor, ')')
FROM products WHERE slug = 'jotron-moscatel-dulce-2022' AND @ok;

-- Al relanzar: renueva la fecha de los pedidos de demostración que siguen en curso
UPDATE orders SET status_updated_at = NOW()
WHERE @ya > 0 AND user_id = @cliente AND (billing_address_id = @factura OR shipping_address_id = @envio)
  AND status_id IN (SELECT status_id FROM order_statuses WHERE name IN ('Confirmado', 'En proceso', 'Preparado', 'Enviado'));

-- «¡NUEVO!»
UPDATE products SET created_at = NOW()
WHERE slug IN ('jotron-moscatel-dulce-2022', 'solear-manzanilla', 'cortijo-los-aguilares-pinot-noir-2022')
  AND (@ok OR @ya > 0);

COMMIT;

-- Resultado
SELECT CASE
    WHEN @ok THEN 'Datos de demostración cargados'
    WHEN @ya > 0 THEN 'Ya estaban cargados: fechas renovadas'
    ELSE 'NO SE HA CARGADO NADA: falta alguna cuenta, envío, estado o producto del seed'
END AS resultado;

-- =====================================================================
-- Más vinos (del script ampliado). Las fotos se ponen al final.
-- No depende de lo anterior: solo inserta lo que todavía no exista.
-- =====================================================================
START TRANSACTION;

-- Bodegas
INSERT INTO wineries (name, description, address, city, province, country, phone, email, website, is_blocked)
SELECT 'Bodega Pago de Jotrón', 'Bodega familiar de la Axarquía. Elabora tintos, moscatel y pasas de Málaga en su propia finca.', 'Camino de los Paseros, s/n, 29000 Málaga', 'Málaga', 'Málaga', 'España', '952000000', 'info@pagodejotron.com', 'https://www.pagodejotron.com', FALSE FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM wineries WHERE name = 'Bodega Pago de Jotrón');
INSERT INTO wineries (name, description, address, city, province, country, phone, email, website, is_blocked)
SELECT 'González Byass', 'Bodega de Jerez fundada en 1835, conocida por el fino Tío Pepe.', NULL, 'Jerez de la Frontera', 'Cádiz', 'España', NULL, NULL, NULL, FALSE FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM wineries WHERE name = 'González Byass');
INSERT INTO wineries (name, description, address, city, province, country, phone, email, website, is_blocked)
SELECT 'Emilio Lustau', 'Bodega de Jerez con una amplia gama de generosos y dulces.', NULL, 'Jerez de la Frontera', 'Cádiz', 'España', NULL, NULL, NULL, FALSE FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM wineries WHERE name = 'Emilio Lustau');
INSERT INTO wineries (name, description, address, city, province, country, phone, email, website, is_blocked)
SELECT 'Bodegas Hidalgo-La Gitana', 'Bodega familiar de Sanlúcar, elabora la manzanilla La Gitana.', NULL, 'Sanlúcar de Barrameda', 'Cádiz', 'España', NULL, NULL, NULL, FALSE FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM wineries WHERE name = 'Bodegas Hidalgo-La Gitana');
INSERT INTO wineries (name, description, address, city, province, country, phone, email, website, is_blocked)
SELECT 'Bodegas Alvear', 'Bodega de Montilla dedicada a los vinos de pedro ximénez.', NULL, 'Montilla', 'Córdoba', 'España', NULL, NULL, NULL, FALSE FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM wineries WHERE name = 'Bodegas Alvear');
INSERT INTO wineries (name, description, address, city, province, country, phone, email, website, is_blocked)
SELECT 'Bodegas Toro Albalá', NULL, NULL, 'Aguilar de la Frontera', 'Córdoba', 'España', NULL, NULL, NULL, TRUE FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM wineries WHERE name = 'Bodegas Toro Albalá');
INSERT INTO wineries (name, description, address, city, province, country, phone, email, website, is_blocked)
SELECT 'Bodegas Jorge Ordóñez', NULL, NULL, 'Vélez-Málaga', 'Málaga', 'España', NULL, NULL, NULL, FALSE FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM wineries WHERE name = 'Bodegas Jorge Ordóñez');
INSERT INTO wineries (name, description, address, city, province, country, phone, email, website, is_blocked)
SELECT 'Huerta de Albalá', NULL, NULL, 'Arcos de la Frontera', 'Cádiz', 'España', NULL, NULL, NULL, FALSE FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM wineries WHERE name = 'Huerta de Albalá');
INSERT INTO wineries (name, description, address, city, province, country, phone, email, website, is_blocked)
SELECT 'Bodegas Osborne', NULL, NULL, 'El Puerto de Santa María', 'Cádiz', 'España', NULL, NULL, NULL, FALSE FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM wineries WHERE name = 'Bodegas Osborne');
INSERT INTO wineries (name, description, address, city, province, country, phone, email, website, is_blocked)
SELECT 'Bodegas Valdespino', NULL, NULL, 'Jerez de la Frontera', 'Cádiz', 'España', NULL, NULL, NULL, FALSE FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM wineries WHERE name = 'Bodegas Valdespino');
INSERT INTO wineries (name, description, address, city, province, country, phone, email, website, is_blocked)
SELECT 'Williams & Humbert', NULL, NULL, 'Jerez de la Frontera', 'Cádiz', 'España', NULL, NULL, NULL, FALSE FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM wineries WHERE name = 'Williams & Humbert');
INSERT INTO wineries (name, description, address, city, province, country, phone, email, website, is_blocked)
SELECT 'Finca La Melonera', NULL, NULL, 'Ronda', 'Málaga', 'España', NULL, NULL, NULL, FALSE FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM wineries WHERE name = 'Finca La Melonera');
INSERT INTO wineries (name, description, address, city, province, country, phone, email, website, is_blocked)
SELECT 'Bodegas Privilegio del Condado', NULL, NULL, 'Bollullos Par del Condado', 'Huelva', 'España', NULL, NULL, NULL, FALSE FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM wineries WHERE name = 'Bodegas Privilegio del Condado');

-- Categorías y uvas que faltan
INSERT INTO categories (name) SELECT 'Tinto crianza' FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Tinto crianza');
INSERT INTO categories (name) SELECT 'Blanco seco' FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Blanco seco');
INSERT INTO categories (name) SELECT 'Fino' FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Fino');
INSERT INTO categories (name) SELECT 'Manzanilla' FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Manzanilla');
INSERT INTO categories (name) SELECT 'Amontillado' FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Amontillado');
INSERT INTO categories (name) SELECT 'Oloroso' FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Oloroso');
INSERT INTO categories (name) SELECT 'Pedro Ximénez' FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Pedro Ximénez');
INSERT INTO categories (name) SELECT 'Palo cortado' FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Palo cortado');
INSERT INTO categories (name) SELECT 'Medium' FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Medium');
INSERT INTO grapes (name, color) SELECT 'Syrah', 'Tinta' FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM grapes WHERE name = 'Syrah');
INSERT INTO grapes (name, color) SELECT 'Moscatel de Alejandría', 'Blanca' FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM grapes WHERE name = 'Moscatel de Alejandría');
INSERT INTO grapes (name, color) SELECT 'Palomino Fino', 'Blanca' FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM grapes WHERE name = 'Palomino Fino');
INSERT INTO grapes (name, color) SELECT 'Pedro Ximénez', 'Blanca' FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM grapes WHERE name = 'Pedro Ximénez');
INSERT INTO grapes (name, color) SELECT 'Merlot', 'Tinta' FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM grapes WHERE name = 'Merlot');
INSERT INTO grapes (name, color) SELECT 'Cabernet Sauvignon', 'Tinta' FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM grapes WHERE name = 'Cabernet Sauvignon');
INSERT INTO grapes (name, color) SELECT 'Zalema', 'Blanca' FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM grapes WHERE name = 'Zalema');
INSERT INTO grapes (name, color) SELECT 'Tintilla de Rota', 'Tinta' FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM grapes WHERE name = 'Tintilla de Rota');

-- Jotrón Moscatel Seco
INSERT INTO products (name, slug, winery_id, guarantee_of_origin_id, typology_id, vintage, description, visual_note, aroma_note, palate_note, min_temperature, max_temperature, alcohol_content, food_pairing, is_blocked, created_at, aging_time, aging_method, production, vineyard_altitude, soil_type, yield)
SELECT 'Jotrón Moscatel Seco', 'jotron-moscatel-seco-2025', w.winery_id, g.guarantee_of_origin_id, t.typology_id, 2025, 'Blanco seco de moscatel de Alejandría, fermentado en depósito a baja temperatura.', 'Amarillo limón con reflejos verdosos.', 'Flor de azahar, uva fresca y lima.', 'Seco, aromático y muy fresco.', 6.00, 8.00, 12.50, 'Ajoblanco, pescado a la plancha y cocina asiática.', FALSE, '2026-04-14 10:20:00', NULL, NULL, NULL, NULL, NULL, NULL
FROM wineries w, guarantees_of_origin g, typologies t
WHERE w.name = 'Bodega Pago de Jotrón' AND g.name = 'Sierras de Málaga' AND t.name = 'Blanco'
  AND NOT EXISTS (SELECT 1 FROM products WHERE slug = 'jotron-moscatel-seco-2025');
INSERT IGNORE INTO product_variants (product_id, format, capacity, capacity_unit, price, stock, is_blocked)
SELECT product_id, 'Botella', 750, 'ml', 8.90, 90, FALSE FROM products WHERE slug = 'jotron-moscatel-seco-2025';
INSERT IGNORE INTO product_categories (product_id, category_id)
SELECT p.product_id, c.category_id FROM products p, categories c WHERE p.slug = 'jotron-moscatel-seco-2025' AND c.name = 'Blanco seco';
INSERT IGNORE INTO product_grapes (product_id, grape_id, percentage)
SELECT p.product_id, g.grape_id, 100 FROM products p, grapes g WHERE p.slug = 'jotron-moscatel-seco-2025' AND g.name = 'Moscatel de Alejandría';
INSERT IGNORE INTO product_tasting_tags (product_id, tasting_tag_id)
SELECT p.product_id, t.tasting_tag_id FROM products p, tasting_tags t WHERE p.slug = 'jotron-moscatel-seco-2025' AND t.name = 'Afrutado';
INSERT IGNORE INTO product_tasting_tags (product_id, tasting_tag_id)
SELECT p.product_id, t.tasting_tag_id FROM products p, tasting_tags t WHERE p.slug = 'jotron-moscatel-seco-2025' AND t.name = 'Floral';
INSERT IGNORE INTO product_tasting_tags (product_id, tasting_tag_id)
SELECT p.product_id, t.tasting_tag_id FROM products p, tasting_tags t WHERE p.slug = 'jotron-moscatel-seco-2025' AND t.name = 'Fresco';
INSERT IGNORE INTO product_steps (product_id, position, title, description)
SELECT product_id, 1, 'Vendimia', 'Vendimia temprana para conservar la acidez.' FROM products WHERE slug = 'jotron-moscatel-seco-2025';
INSERT IGNORE INTO product_steps (product_id, position, title, description)
SELECT product_id, 2, 'Maceración', 'Maceración en frío de la piel para extraer los aromas.' FROM products WHERE slug = 'jotron-moscatel-seco-2025';
INSERT IGNORE INTO product_steps (product_id, position, title, description)
SELECT product_id, 3, 'Fermentación', 'Fermentación lenta en depósitos de acero.' FROM products WHERE slug = 'jotron-moscatel-seco-2025';
INSERT IGNORE INTO product_steps (product_id, position, title, description)
SELECT product_id, 4, 'Embotellado', 'Embotellado en primavera, sin paso por madera.' FROM products WHERE slug = 'jotron-moscatel-seco-2025';

-- Viña AB Amontillado
INSERT INTO products (name, slug, winery_id, guarantee_of_origin_id, typology_id, vintage, description, visual_note, aroma_note, palate_note, min_temperature, max_temperature, alcohol_content, food_pairing, is_blocked, created_at, aging_time, aging_method, production, vineyard_altitude, soil_type, yield)
SELECT 'Viña AB Amontillado', 'vina-ab-amontillado', w.winery_id, g.guarantee_of_origin_id, t.typology_id, NULL, 'Amontillado seco que empieza su crianza bajo velo de flor y la termina en crianza oxidativa.', 'Ámbar brillante.', 'Avellana, madera noble y notas salinas.', 'Seco, sabroso y largo.', 12.00, 14.00, 16.50, 'Consomé, alcachofas y carnes blancas.', FALSE, '2026-04-20 09:00:00', NULL, NULL, NULL, NULL, NULL, NULL
FROM wineries w, guarantees_of_origin g, typologies t
WHERE w.name = 'González Byass' AND g.name = 'Jerez-Xérès-Sherry' AND t.name = 'Generoso'
  AND NOT EXISTS (SELECT 1 FROM products WHERE slug = 'vina-ab-amontillado');
INSERT IGNORE INTO product_variants (product_id, format, capacity, capacity_unit, price, stock, is_blocked)
SELECT product_id, 'Botella', 750, 'ml', 13.50, 30, FALSE FROM products WHERE slug = 'vina-ab-amontillado';
INSERT IGNORE INTO product_categories (product_id, category_id)
SELECT p.product_id, c.category_id FROM products p, categories c WHERE p.slug = 'vina-ab-amontillado' AND c.name = 'Amontillado';
INSERT IGNORE INTO product_grapes (product_id, grape_id, percentage)
SELECT p.product_id, g.grape_id, 100 FROM products p, grapes g WHERE p.slug = 'vina-ab-amontillado' AND g.name = 'Palomino Fino';
INSERT IGNORE INTO product_tasting_tags (product_id, tasting_tag_id)
SELECT p.product_id, t.tasting_tag_id FROM products p, tasting_tags t WHERE p.slug = 'vina-ab-amontillado' AND t.name = 'Tostado';
INSERT IGNORE INTO product_tasting_tags (product_id, tasting_tag_id)
SELECT p.product_id, t.tasting_tag_id FROM products p, tasting_tags t WHERE p.slug = 'vina-ab-amontillado' AND t.name = 'Seco';

-- Leonor Palo Cortado
INSERT INTO products (name, slug, winery_id, guarantee_of_origin_id, typology_id, vintage, description, visual_note, aroma_note, palate_note, min_temperature, max_temperature, alcohol_content, food_pairing, is_blocked, created_at, aging_time, aging_method, production, vineyard_altitude, soil_type, yield)
SELECT 'Leonor Palo Cortado', 'leonor-palo-cortado', w.winery_id, g.guarantee_of_origin_id, t.typology_id, NULL, 'Palo cortado con doce años de crianza media en solera.', 'Caoba claro.', 'Nuez, cuero y piel de naranja confitada.', 'Seco, complejo y de final muy largo.', 12.00, 14.00, 20.00, 'Guisos de caza y quesos muy curados.', FALSE, '2026-04-20 09:10:00', NULL, NULL, NULL, NULL, NULL, NULL
FROM wineries w, guarantees_of_origin g, typologies t
WHERE w.name = 'González Byass' AND g.name = 'Jerez-Xérès-Sherry' AND t.name = 'Generoso'
  AND NOT EXISTS (SELECT 1 FROM products WHERE slug = 'leonor-palo-cortado');
INSERT IGNORE INTO product_variants (product_id, format, capacity, capacity_unit, price, stock, is_blocked)
SELECT product_id, 'Botella', 750, 'ml', 19.90, 18, FALSE FROM products WHERE slug = 'leonor-palo-cortado';
INSERT IGNORE INTO product_categories (product_id, category_id)
SELECT p.product_id, c.category_id FROM products p, categories c WHERE p.slug = 'leonor-palo-cortado' AND c.name = 'Palo cortado';
INSERT IGNORE INTO product_grapes (product_id, grape_id, percentage)
SELECT p.product_id, g.grape_id, 100 FROM products p, grapes g WHERE p.slug = 'leonor-palo-cortado' AND g.name = 'Palomino Fino';
INSERT IGNORE INTO product_tasting_tags (product_id, tasting_tag_id)
SELECT p.product_id, t.tasting_tag_id FROM products p, tasting_tags t WHERE p.slug = 'leonor-palo-cortado' AND t.name = 'Especiado';
INSERT IGNORE INTO product_tasting_tags (product_id, tasting_tag_id)
SELECT p.product_id, t.tasting_tag_id FROM products p, tasting_tags t WHERE p.slug = 'leonor-palo-cortado' AND t.name = 'Seco';

-- La Gitana Manzanilla
INSERT INTO products (name, slug, winery_id, guarantee_of_origin_id, typology_id, vintage, description, visual_note, aroma_note, palate_note, min_temperature, max_temperature, alcohol_content, food_pairing, is_blocked, created_at, aging_time, aging_method, production, vineyard_altitude, soil_type, yield)
SELECT 'La Gitana Manzanilla', 'la-gitana-manzanilla', w.winery_id, g.guarantee_of_origin_id, t.typology_id, NULL, 'Manzanilla clásica de Sanlúcar, criada bajo velo de flor.', 'Amarillo pálido.', 'Levadura, camomila y salinidad.', 'Ligera, seca y fresca.', 6.00, 8.00, 15.00, 'Gambas, tortillitas de camarones y frituras.', FALSE, '2026-04-20 09:20:00', NULL, NULL, NULL, NULL, NULL, NULL
FROM wineries w, guarantees_of_origin g, typologies t
WHERE w.name = 'Bodegas Hidalgo-La Gitana' AND g.name = 'Manzanilla-Sanlúcar de Barrameda' AND t.name = 'Generoso'
  AND NOT EXISTS (SELECT 1 FROM products WHERE slug = 'la-gitana-manzanilla');
INSERT IGNORE INTO product_variants (product_id, format, capacity, capacity_unit, price, stock, is_blocked)
SELECT product_id, 'Botella', 750, 'ml', 8.50, 72, FALSE FROM products WHERE slug = 'la-gitana-manzanilla';
INSERT IGNORE INTO product_categories (product_id, category_id)
SELECT p.product_id, c.category_id FROM products p, categories c WHERE p.slug = 'la-gitana-manzanilla' AND c.name = 'Manzanilla';
INSERT IGNORE INTO product_grapes (product_id, grape_id, percentage)
SELECT p.product_id, g.grape_id, 100 FROM products p, grapes g WHERE p.slug = 'la-gitana-manzanilla' AND g.name = 'Palomino Fino';
INSERT IGNORE INTO product_tasting_tags (product_id, tasting_tag_id)
SELECT p.product_id, t.tasting_tag_id FROM products p, tasting_tags t WHERE p.slug = 'la-gitana-manzanilla' AND t.name = 'Salino';
INSERT IGNORE INTO product_tasting_tags (product_id, tasting_tag_id)
SELECT p.product_id, t.tasting_tag_id FROM products p, tasting_tags t WHERE p.slug = 'la-gitana-manzanilla' AND t.name = 'Seco';
INSERT IGNORE INTO product_tasting_tags (product_id, tasting_tag_id)
SELECT p.product_id, t.tasting_tag_id FROM products p, tasting_tags t WHERE p.slug = 'la-gitana-manzanilla' AND t.name = 'Fresco';

-- Napoleón Amontillado
INSERT INTO products (name, slug, winery_id, guarantee_of_origin_id, typology_id, vintage, description, visual_note, aroma_note, palate_note, min_temperature, max_temperature, alcohol_content, food_pairing, is_blocked, created_at, aging_time, aging_method, production, vineyard_altitude, soil_type, yield)
SELECT 'Napoleón Amontillado', 'napoleon-amontillado', w.winery_id, g.guarantee_of_origin_id, t.typology_id, NULL, 'Amontillado de Sanlúcar con crianza biológica y oxidativa.', 'Ámbar dorado.', 'Avellana tostada y yodo.', 'Seco, envolvente y salino.', 12.00, 14.00, 17.50, 'Atún encebollado y setas.', FALSE, '2026-04-20 09:30:00', NULL, NULL, NULL, NULL, NULL, NULL
FROM wineries w, guarantees_of_origin g, typologies t
WHERE w.name = 'Bodegas Hidalgo-La Gitana' AND g.name = 'Manzanilla-Sanlúcar de Barrameda' AND t.name = 'Generoso'
  AND NOT EXISTS (SELECT 1 FROM products WHERE slug = 'napoleon-amontillado');
INSERT IGNORE INTO product_variants (product_id, format, capacity, capacity_unit, price, stock, is_blocked)
SELECT product_id, 'Botella', 750, 'ml', 14.50, 20, FALSE FROM products WHERE slug = 'napoleon-amontillado';
INSERT IGNORE INTO product_categories (product_id, category_id)
SELECT p.product_id, c.category_id FROM products p, categories c WHERE p.slug = 'napoleon-amontillado' AND c.name = 'Amontillado';
INSERT IGNORE INTO product_grapes (product_id, grape_id, percentage)
SELECT p.product_id, g.grape_id, 100 FROM products p, grapes g WHERE p.slug = 'napoleon-amontillado' AND g.name = 'Palomino Fino';
INSERT IGNORE INTO product_tasting_tags (product_id, tasting_tag_id)
SELECT p.product_id, t.tasting_tag_id FROM products p, tasting_tags t WHERE p.slug = 'napoleon-amontillado' AND t.name = 'Tostado';
INSERT IGNORE INTO product_tasting_tags (product_id, tasting_tag_id)
SELECT p.product_id, t.tasting_tag_id FROM products p, tasting_tags t WHERE p.slug = 'napoleon-amontillado' AND t.name = 'Seco';

-- Lustau Don Nuño Oloroso
INSERT INTO products (name, slug, winery_id, guarantee_of_origin_id, typology_id, vintage, description, visual_note, aroma_note, palate_note, min_temperature, max_temperature, alcohol_content, food_pairing, is_blocked, created_at, aging_time, aging_method, production, vineyard_altitude, soil_type, yield)
SELECT 'Lustau Don Nuño Oloroso', 'lustau-don-nuno-oloroso', w.winery_id, g.guarantee_of_origin_id, t.typology_id, NULL, 'Oloroso seco de crianza oxidativa en solera.', 'Caoba con reflejos ámbar.', 'Nuez, especias y madera noble.', 'Seco, potente y redondo.', 13.00, 15.00, 20.00, 'Rabo de toro y carnes rojas guisadas.', FALSE, '2026-04-20 09:40:00', NULL, NULL, NULL, NULL, NULL, NULL
FROM wineries w, guarantees_of_origin g, typologies t
WHERE w.name = 'Emilio Lustau' AND g.name = 'Jerez-Xérès-Sherry' AND t.name = 'Generoso'
  AND NOT EXISTS (SELECT 1 FROM products WHERE slug = 'lustau-don-nuno-oloroso');
INSERT IGNORE INTO product_variants (product_id, format, capacity, capacity_unit, price, stock, is_blocked)
SELECT product_id, 'Botella', 750, 'ml', 18.00, 22, FALSE FROM products WHERE slug = 'lustau-don-nuno-oloroso';
INSERT IGNORE INTO product_categories (product_id, category_id)
SELECT p.product_id, c.category_id FROM products p, categories c WHERE p.slug = 'lustau-don-nuno-oloroso' AND c.name = 'Oloroso';
INSERT IGNORE INTO product_grapes (product_id, grape_id, percentage)
SELECT p.product_id, g.grape_id, 100 FROM products p, grapes g WHERE p.slug = 'lustau-don-nuno-oloroso' AND g.name = 'Palomino Fino';
INSERT IGNORE INTO product_tasting_tags (product_id, tasting_tag_id)
SELECT p.product_id, t.tasting_tag_id FROM products p, tasting_tags t WHERE p.slug = 'lustau-don-nuno-oloroso' AND t.name = 'Especiado';
INSERT IGNORE INTO product_tasting_tags (product_id, tasting_tag_id)
SELECT p.product_id, t.tasting_tag_id FROM products p, tasting_tags t WHERE p.slug = 'lustau-don-nuno-oloroso' AND t.name = 'Seco';

-- Alvear Pedro Ximénez Solera 1927
INSERT INTO products (name, slug, winery_id, guarantee_of_origin_id, typology_id, vintage, description, visual_note, aroma_note, palate_note, min_temperature, max_temperature, alcohol_content, food_pairing, is_blocked, created_at, aging_time, aging_method, production, vineyard_altitude, soil_type, yield)
SELECT 'Alvear Pedro Ximénez Solera 1927', 'alvear-pedro-ximenez-solera-1927', w.winery_id, g.guarantee_of_origin_id, t.typology_id, NULL, 'Pedro Ximénez dulce de una solera fundada en 1927.', 'Ébano con ribete yodado.', 'Pasa, regaliz y tostados.', 'Muy dulce, sedoso y largo.', 12.00, 14.00, 16.00, 'Postres de chocolate y helados.', FALSE, '2026-05-04 10:00:00', NULL, NULL, NULL, NULL, NULL, NULL
FROM wineries w, guarantees_of_origin g, typologies t
WHERE w.name = 'Bodegas Alvear' AND g.name = 'Montilla-Moriles' AND t.name = 'Dulce'
  AND NOT EXISTS (SELECT 1 FROM products WHERE slug = 'alvear-pedro-ximenez-solera-1927');
INSERT IGNORE INTO product_variants (product_id, format, capacity, capacity_unit, price, stock, is_blocked)
SELECT product_id, 'Media botella', 375, 'ml', 24.50, 15, FALSE FROM products WHERE slug = 'alvear-pedro-ximenez-solera-1927';
INSERT IGNORE INTO product_categories (product_id, category_id)
SELECT p.product_id, c.category_id FROM products p, categories c WHERE p.slug = 'alvear-pedro-ximenez-solera-1927' AND c.name = 'Pedro Ximénez';
INSERT IGNORE INTO product_grapes (product_id, grape_id, percentage)
SELECT p.product_id, g.grape_id, 100 FROM products p, grapes g WHERE p.slug = 'alvear-pedro-ximenez-solera-1927' AND g.name = 'Pedro Ximénez';
INSERT IGNORE INTO product_tasting_tags (product_id, tasting_tag_id)
SELECT p.product_id, t.tasting_tag_id FROM products p, tasting_tags t WHERE p.slug = 'alvear-pedro-ximenez-solera-1927' AND t.name = 'Dulce';
INSERT IGNORE INTO product_tasting_tags (product_id, tasting_tag_id)
SELECT p.product_id, t.tasting_tag_id FROM products p, tasting_tags t WHERE p.slug = 'alvear-pedro-ximenez-solera-1927' AND t.name = 'Untuoso';

-- Toro Albalá Don PX
INSERT INTO products (name, slug, winery_id, guarantee_of_origin_id, typology_id, vintage, description, visual_note, aroma_note, palate_note, min_temperature, max_temperature, alcohol_content, food_pairing, is_blocked, created_at, aging_time, aging_method, production, vineyard_altitude, soil_type, yield)
SELECT 'Toro Albalá Don PX', 'toro-albala-don-px-2019', w.winery_id, g.guarantee_of_origin_id, t.typology_id, 2019, 'Pedro Ximénez de añada con la uva pasificada al sol en la campiña cordobesa.', 'Caoba oscuro.', 'Higo seco, dátil y miel.', 'Dulce, denso y fresco a la vez.', 12.00, 14.00, 17.00, 'Quesos azules y postres de frutos secos.', FALSE, '2026-05-04 10:10:00', NULL, NULL, NULL, NULL, NULL, NULL
FROM wineries w, guarantees_of_origin g, typologies t
WHERE w.name = 'Bodegas Toro Albalá' AND g.name = 'Montilla-Moriles' AND t.name = 'Dulce'
  AND NOT EXISTS (SELECT 1 FROM products WHERE slug = 'toro-albala-don-px-2019');
INSERT IGNORE INTO product_variants (product_id, format, capacity, capacity_unit, price, stock, is_blocked)
SELECT product_id, 'Media botella', 375, 'ml', 29.00, 12, FALSE FROM products WHERE slug = 'toro-albala-don-px-2019';
INSERT IGNORE INTO product_categories (product_id, category_id)
SELECT p.product_id, c.category_id FROM products p, categories c WHERE p.slug = 'toro-albala-don-px-2019' AND c.name = 'Pedro Ximénez';
INSERT IGNORE INTO product_grapes (product_id, grape_id, percentage)
SELECT p.product_id, g.grape_id, 100 FROM products p, grapes g WHERE p.slug = 'toro-albala-don-px-2019' AND g.name = 'Pedro Ximénez';
INSERT IGNORE INTO product_tasting_tags (product_id, tasting_tag_id)
SELECT p.product_id, t.tasting_tag_id FROM products p, tasting_tags t WHERE p.slug = 'toro-albala-don-px-2019' AND t.name = 'Dulce';
INSERT IGNORE INTO product_tasting_tags (product_id, tasting_tag_id)
SELECT p.product_id, t.tasting_tag_id FROM products p, tasting_tags t WHERE p.slug = 'toro-albala-don-px-2019' AND t.name = 'Untuoso';

-- Botani Moscatel Seco
INSERT INTO products (name, slug, winery_id, guarantee_of_origin_id, typology_id, vintage, description, visual_note, aroma_note, palate_note, min_temperature, max_temperature, alcohol_content, food_pairing, is_blocked, created_at, aging_time, aging_method, production, vineyard_altitude, soil_type, yield)
SELECT 'Botani Moscatel Seco', 'botani-moscatel-seco-2024', w.winery_id, g.guarantee_of_origin_id, t.typology_id, 2024, 'Blanco seco de moscatel de Alejandría de viñas viejas de la Axarquía.', 'Amarillo pajizo brillante.', 'Azahar, lichi y cítricos.', 'Seco, fresco y muy aromático.', 6.00, 8.00, 13.00, 'Ensaladas, sushi y quesos de cabra.', FALSE, '2026-05-04 10:20:00', NULL, NULL, NULL, NULL, NULL, NULL
FROM wineries w, guarantees_of_origin g, typologies t
WHERE w.name = 'Bodegas Jorge Ordóñez' AND g.name = 'Sierras de Málaga' AND t.name = 'Blanco'
  AND NOT EXISTS (SELECT 1 FROM products WHERE slug = 'botani-moscatel-seco-2024');
INSERT IGNORE INTO product_variants (product_id, format, capacity, capacity_unit, price, stock, is_blocked)
SELECT product_id, 'Botella', 750, 'ml', 13.90, 40, FALSE FROM products WHERE slug = 'botani-moscatel-seco-2024';
INSERT IGNORE INTO product_categories (product_id, category_id)
SELECT p.product_id, c.category_id FROM products p, categories c WHERE p.slug = 'botani-moscatel-seco-2024' AND c.name = 'Blanco seco';
INSERT IGNORE INTO product_grapes (product_id, grape_id, percentage)
SELECT p.product_id, g.grape_id, 100 FROM products p, grapes g WHERE p.slug = 'botani-moscatel-seco-2024' AND g.name = 'Moscatel de Alejandría';
INSERT IGNORE INTO product_tasting_tags (product_id, tasting_tag_id)
SELECT p.product_id, t.tasting_tag_id FROM products p, tasting_tags t WHERE p.slug = 'botani-moscatel-seco-2024' AND t.name = 'Afrutado';
INSERT IGNORE INTO product_tasting_tags (product_id, tasting_tag_id)
SELECT p.product_id, t.tasting_tag_id FROM products p, tasting_tags t WHERE p.slug = 'botani-moscatel-seco-2024' AND t.name = 'Floral';
INSERT IGNORE INTO product_tasting_tags (product_id, tasting_tag_id)
SELECT p.product_id, t.tasting_tag_id FROM products p, tasting_tags t WHERE p.slug = 'botani-moscatel-seco-2024' AND t.name = 'Fresco';

-- Taberner
INSERT INTO products (name, slug, winery_id, guarantee_of_origin_id, typology_id, vintage, description, visual_note, aroma_note, palate_note, min_temperature, max_temperature, alcohol_content, food_pairing, is_blocked, created_at, aging_time, aging_method, production, vineyard_altitude, soil_type, yield)
SELECT 'Taberner', 'taberner-2021', w.winery_id, g.guarantee_of_origin_id, t.typology_id, 2021, 'Tinto de syrah, merlot y cabernet sauvignon con doce meses en barrica.', 'Rojo picota de capa alta.', 'Fruta negra, cacao y especias.', 'Potente, carnoso y equilibrado.', 15.00, 17.00, 14.50, 'Retinto a la brasa y quesos payoyos.', FALSE, '2026-05-04 10:30:00', NULL, NULL, NULL, NULL, NULL, NULL
FROM wineries w, guarantees_of_origin g, typologies t
WHERE w.name = 'Huerta de Albalá' AND g.name = 'Cádiz' AND t.name = 'Tinto'
  AND NOT EXISTS (SELECT 1 FROM products WHERE slug = 'taberner-2021');
INSERT IGNORE INTO product_variants (product_id, format, capacity, capacity_unit, price, stock, is_blocked)
SELECT product_id, 'Botella', 750, 'ml', 19.00, 24, FALSE FROM products WHERE slug = 'taberner-2021';
INSERT IGNORE INTO product_categories (product_id, category_id)
SELECT p.product_id, c.category_id FROM products p, categories c WHERE p.slug = 'taberner-2021' AND c.name = 'Tinto crianza';
INSERT IGNORE INTO product_grapes (product_id, grape_id, percentage)
SELECT p.product_id, g.grape_id, 50 FROM products p, grapes g WHERE p.slug = 'taberner-2021' AND g.name = 'Syrah';
INSERT IGNORE INTO product_grapes (product_id, grape_id, percentage)
SELECT p.product_id, g.grape_id, 30 FROM products p, grapes g WHERE p.slug = 'taberner-2021' AND g.name = 'Merlot';
INSERT IGNORE INTO product_grapes (product_id, grape_id, percentage)
SELECT p.product_id, g.grape_id, 20 FROM products p, grapes g WHERE p.slug = 'taberner-2021' AND g.name = 'Cabernet Sauvignon';
INSERT IGNORE INTO product_tasting_tags (product_id, tasting_tag_id)
SELECT p.product_id, t.tasting_tag_id FROM products p, tasting_tags t WHERE p.slug = 'taberner-2021' AND t.name = 'Tostado';
INSERT IGNORE INTO product_tasting_tags (product_id, tasting_tag_id)
SELECT p.product_id, t.tasting_tag_id FROM products p, tasting_tags t WHERE p.slug = 'taberner-2021' AND t.name = 'Especiado';

-- Valdespino Fino Inocente
INSERT INTO products (name, slug, winery_id, guarantee_of_origin_id, typology_id, vintage, description, visual_note, aroma_note, palate_note, min_temperature, max_temperature, alcohol_content, food_pairing, is_blocked, created_at, aging_time, aging_method, production, vineyard_altitude, soil_type, yield)
SELECT 'Valdespino Fino Inocente', 'valdespino-fino-inocente', w.winery_id, g.guarantee_of_origin_id, t.typology_id, NULL, 'Fino de pago Macharnudo con larga crianza bajo velo de flor.', 'Oro pálido.', 'Almendra, flor y tiza.', 'Seco, profundo y salino.', 6.00, 8.00, 15.00, 'Mariscos, jamón y almendras fritas.', FALSE, '2026-05-18 09:00:00', NULL, NULL, NULL, NULL, NULL, NULL
FROM wineries w, guarantees_of_origin g, typologies t
WHERE w.name = 'Bodegas Valdespino' AND g.name = 'Jerez-Xérès-Sherry' AND t.name = 'Generoso'
  AND NOT EXISTS (SELECT 1 FROM products WHERE slug = 'valdespino-fino-inocente');
INSERT IGNORE INTO product_variants (product_id, format, capacity, capacity_unit, price, stock, is_blocked)
SELECT product_id, 'Botella', 750, 'ml', 16.50, 24, FALSE FROM products WHERE slug = 'valdespino-fino-inocente';
INSERT IGNORE INTO product_categories (product_id, category_id)
SELECT p.product_id, c.category_id FROM products p, categories c WHERE p.slug = 'valdespino-fino-inocente' AND c.name = 'Fino';
INSERT IGNORE INTO product_grapes (product_id, grape_id, percentage)
SELECT p.product_id, g.grape_id, 100 FROM products p, grapes g WHERE p.slug = 'valdespino-fino-inocente' AND g.name = 'Palomino Fino';
INSERT IGNORE INTO product_tasting_tags (product_id, tasting_tag_id)
SELECT p.product_id, t.tasting_tag_id FROM products p, tasting_tags t WHERE p.slug = 'valdespino-fino-inocente' AND t.name = 'Salino';
INSERT IGNORE INTO product_tasting_tags (product_id, tasting_tag_id)
SELECT p.product_id, t.tasting_tag_id FROM products p, tasting_tags t WHERE p.slug = 'valdespino-fino-inocente' AND t.name = 'Seco';

-- Dry Sack Medium
INSERT INTO products (name, slug, winery_id, guarantee_of_origin_id, typology_id, vintage, description, visual_note, aroma_note, palate_note, min_temperature, max_temperature, alcohol_content, food_pairing, is_blocked, created_at, aging_time, aging_method, production, vineyard_altitude, soil_type, yield)
SELECT 'Dry Sack Medium', 'dry-sack-medium', w.winery_id, g.guarantee_of_origin_id, t.typology_id, NULL, 'Medium de amontillado y oloroso suavizado con un toque de pedro ximénez.', 'Ámbar.', 'Frutos secos y caramelo.', 'Abocado, suave y fácil de beber.', 10.00, 12.00, 19.00, 'Patés, foie y aperitivos.', FALSE, '2026-05-18 09:10:00', NULL, NULL, NULL, NULL, NULL, NULL
FROM wineries w, guarantees_of_origin g, typologies t
WHERE w.name = 'Williams & Humbert' AND g.name = 'Jerez-Xérès-Sherry' AND t.name = 'Generoso'
  AND NOT EXISTS (SELECT 1 FROM products WHERE slug = 'dry-sack-medium');
INSERT IGNORE INTO product_variants (product_id, format, capacity, capacity_unit, price, stock, is_blocked)
SELECT product_id, 'Botella', 750, 'ml', 10.90, 36, FALSE FROM products WHERE slug = 'dry-sack-medium';
INSERT IGNORE INTO product_categories (product_id, category_id)
SELECT p.product_id, c.category_id FROM products p, categories c WHERE p.slug = 'dry-sack-medium' AND c.name = 'Medium';
INSERT IGNORE INTO product_grapes (product_id, grape_id, percentage)
SELECT p.product_id, g.grape_id, 85 FROM products p, grapes g WHERE p.slug = 'dry-sack-medium' AND g.name = 'Palomino Fino';
INSERT IGNORE INTO product_grapes (product_id, grape_id, percentage)
SELECT p.product_id, g.grape_id, 15 FROM products p, grapes g WHERE p.slug = 'dry-sack-medium' AND g.name = 'Pedro Ximénez';
INSERT IGNORE INTO product_tasting_tags (product_id, tasting_tag_id)
SELECT p.product_id, t.tasting_tag_id FROM products p, tasting_tags t WHERE p.slug = 'dry-sack-medium' AND t.name = 'Afrutado';
INSERT IGNORE INTO product_tasting_tags (product_id, tasting_tag_id)
SELECT p.product_id, t.tasting_tag_id FROM products p, tasting_tags t WHERE p.slug = 'dry-sack-medium' AND t.name = 'Tostado';

-- Osborne Fino Quinta
INSERT INTO products (name, slug, winery_id, guarantee_of_origin_id, typology_id, vintage, description, visual_note, aroma_note, palate_note, min_temperature, max_temperature, alcohol_content, food_pairing, is_blocked, created_at, aging_time, aging_method, production, vineyard_altitude, soil_type, yield)
SELECT 'Osborne Fino Quinta', 'osborne-fino-quinta', w.winery_id, g.guarantee_of_origin_id, t.typology_id, NULL, 'Fino de El Puerto de Santa María, criado bajo velo de flor.', 'Amarillo pajizo.', 'Almendra y levadura.', 'Seco, ligero y fresco.', 6.00, 8.00, 15.00, 'Pescaíto frito y aceitunas.', FALSE, '2026-05-18 09:20:00', NULL, NULL, NULL, NULL, NULL, NULL
FROM wineries w, guarantees_of_origin g, typologies t
WHERE w.name = 'Bodegas Osborne' AND g.name = 'Jerez-Xérès-Sherry' AND t.name = 'Generoso'
  AND NOT EXISTS (SELECT 1 FROM products WHERE slug = 'osborne-fino-quinta');
INSERT IGNORE INTO product_variants (product_id, format, capacity, capacity_unit, price, stock, is_blocked)
SELECT product_id, 'Botella', 750, 'ml', 9.50, 48, FALSE FROM products WHERE slug = 'osborne-fino-quinta';
INSERT IGNORE INTO product_categories (product_id, category_id)
SELECT p.product_id, c.category_id FROM products p, categories c WHERE p.slug = 'osborne-fino-quinta' AND c.name = 'Fino';
INSERT IGNORE INTO product_grapes (product_id, grape_id, percentage)
SELECT p.product_id, g.grape_id, 100 FROM products p, grapes g WHERE p.slug = 'osborne-fino-quinta' AND g.name = 'Palomino Fino';
INSERT IGNORE INTO product_tasting_tags (product_id, tasting_tag_id)
SELECT p.product_id, t.tasting_tag_id FROM products p, tasting_tags t WHERE p.slug = 'osborne-fino-quinta' AND t.name = 'Salino';
INSERT IGNORE INTO product_tasting_tags (product_id, tasting_tag_id)
SELECT p.product_id, t.tasting_tag_id FROM products p, tasting_tags t WHERE p.slug = 'osborne-fino-quinta' AND t.name = 'Seco';

-- Mioro
INSERT INTO products (name, slug, winery_id, guarantee_of_origin_id, typology_id, vintage, description, visual_note, aroma_note, palate_note, min_temperature, max_temperature, alcohol_content, food_pairing, is_blocked, created_at, aging_time, aging_method, production, vineyard_altitude, soil_type, yield)
SELECT 'Mioro', 'mioro-2025', w.winery_id, g.guarantee_of_origin_id, t.typology_id, 2025, 'Blanco joven de zalema del Condado de Huelva.', 'Amarillo pálido.', 'Manzana verde y flores blancas.', 'Ligero, fresco y fácil.', 6.00, 8.00, 12.00, 'Gambas de Huelva y pescado blanco.', FALSE, '2026-05-18 09:30:00', NULL, NULL, NULL, NULL, NULL, NULL
FROM wineries w, guarantees_of_origin g, typologies t
WHERE w.name = 'Bodegas Privilegio del Condado' AND g.name = 'Condado de Huelva' AND t.name = 'Blanco'
  AND NOT EXISTS (SELECT 1 FROM products WHERE slug = 'mioro-2025');
INSERT IGNORE INTO product_variants (product_id, format, capacity, capacity_unit, price, stock, is_blocked)
SELECT product_id, 'Botella', 750, 'ml', 6.50, 60, FALSE FROM products WHERE slug = 'mioro-2025';
INSERT IGNORE INTO product_categories (product_id, category_id)
SELECT p.product_id, c.category_id FROM products p, categories c WHERE p.slug = 'mioro-2025' AND c.name = 'Blanco seco';
INSERT IGNORE INTO product_grapes (product_id, grape_id, percentage)
SELECT p.product_id, g.grape_id, 100 FROM products p, grapes g WHERE p.slug = 'mioro-2025' AND g.name = 'Zalema';
INSERT IGNORE INTO product_tasting_tags (product_id, tasting_tag_id)
SELECT p.product_id, t.tasting_tag_id FROM products p, tasting_tags t WHERE p.slug = 'mioro-2025' AND t.name = 'Afrutado';
INSERT IGNORE INTO product_tasting_tags (product_id, tasting_tag_id)
SELECT p.product_id, t.tasting_tag_id FROM products p, tasting_tags t WHERE p.slug = 'mioro-2025' AND t.name = 'Floral';
INSERT IGNORE INTO product_tasting_tags (product_id, tasting_tag_id)
SELECT p.product_id, t.tasting_tag_id FROM products p, tasting_tags t WHERE p.slug = 'mioro-2025' AND t.name = 'Fresco';

-- Melonera Payoya Negra
INSERT INTO products (name, slug, winery_id, guarantee_of_origin_id, typology_id, vintage, description, visual_note, aroma_note, palate_note, min_temperature, max_temperature, alcohol_content, food_pairing, is_blocked, created_at, aging_time, aging_method, production, vineyard_altitude, soil_type, yield)
SELECT 'Melonera Payoya Negra', 'melonera-payoya-negra-2021', w.winery_id, g.guarantee_of_origin_id, t.typology_id, 2021, 'Tinto de la serranía de Ronda con variedades recuperadas y syrah.', 'Rojo granate.', 'Fruta roja, monte bajo y pimienta.', 'Fresco, especiado y de tanino fino.', 14.00, 16.00, 14.00, 'Chivo lechal y quesos de cabra payoya.', FALSE, '2026-06-01 10:00:00', NULL, NULL, NULL, NULL, NULL, NULL
FROM wineries w, guarantees_of_origin g, typologies t
WHERE w.name = 'Finca La Melonera' AND g.name = 'Sierras de Málaga' AND t.name = 'Tinto'
  AND NOT EXISTS (SELECT 1 FROM products WHERE slug = 'melonera-payoya-negra-2021');
INSERT IGNORE INTO product_variants (product_id, format, capacity, capacity_unit, price, stock, is_blocked)
SELECT product_id, 'Botella', 750, 'ml', 21.00, 18, FALSE FROM products WHERE slug = 'melonera-payoya-negra-2021';
INSERT IGNORE INTO product_categories (product_id, category_id)
SELECT p.product_id, c.category_id FROM products p, categories c WHERE p.slug = 'melonera-payoya-negra-2021' AND c.name = 'Tinto crianza';
INSERT IGNORE INTO product_grapes (product_id, grape_id, percentage)
SELECT p.product_id, g.grape_id, 60 FROM products p, grapes g WHERE p.slug = 'melonera-payoya-negra-2021' AND g.name = 'Tintilla de Rota';
INSERT IGNORE INTO product_grapes (product_id, grape_id, percentage)
SELECT p.product_id, g.grape_id, 40 FROM products p, grapes g WHERE p.slug = 'melonera-payoya-negra-2021' AND g.name = 'Syrah';
INSERT IGNORE INTO product_tasting_tags (product_id, tasting_tag_id)
SELECT p.product_id, t.tasting_tag_id FROM products p, tasting_tags t WHERE p.slug = 'melonera-payoya-negra-2021' AND t.name = 'Tostado';
INSERT IGNORE INTO product_tasting_tags (product_id, tasting_tag_id)
SELECT p.product_id, t.tasting_tag_id FROM products p, tasting_tags t WHERE p.slug = 'melonera-payoya-negra-2021' AND t.name = 'Especiado';

-- Fotos de las fichas: public_id de Cloudinary. Por slug, se puede relanzar.
UPDATE products SET image = CASE slug
    WHEN 'jotron-tinto-roble-2023' THEN 'pago-jotron/productos/tbsp8oel1dvvaeiqvpc7'
    WHEN 'jotron-moscatel-dulce-2022' THEN 'pago-jotron/productos/rwngcbpvfvdlze2hgoy3'
    WHEN 'pasas-de-malaga-jotron-2025' THEN 'pago-jotron/productos/pasas-de-malaga-jotron'
    WHEN 'tio-pepe-fino' THEN 'pago-jotron/productos/vla2trrbwbqdcuoz0brs'
    WHEN 'solear-manzanilla' THEN 'pago-jotron/productos/gx5mpuy7zr5psvzwfgzt'
    WHEN 'lustau-san-emilio-pedro-ximenez' THEN 'pago-jotron/productos/ko4wbgnb5cjrpraofrm4'
    WHEN 'alvear-fino-cb' THEN 'pago-jotron/productos/zvw9agpip2abe2sq9m7b'
    WHEN 'cortijo-los-aguilares-pinot-noir-2022' THEN 'pago-jotron/productos/gfpocdz2szphqaque8g9'
    WHEN 'jotron-moscatel-seco-2025' THEN 'pago-jotron/productos/akrf3axffhflxy1gkiff'
    WHEN 'vina-ab-amontillado' THEN 'pago-jotron/productos/rgcnlfte7rxyigrsucwi'
    WHEN 'leonor-palo-cortado' THEN 'pago-jotron/productos/cl5hfmegt943bmus1qzf'
    WHEN 'la-gitana-manzanilla' THEN 'pago-jotron/productos/jdqvlrvol6mts7irakjq'
    WHEN 'napoleon-amontillado' THEN 'pago-jotron/productos/nstzf0u55ecqp8liuy5w'
    WHEN 'lustau-don-nuno-oloroso' THEN 'pago-jotron/productos/zcpztjpaqvhrzz18jlr9'
    WHEN 'alvear-pedro-ximenez-solera-1927' THEN 'pago-jotron/productos/enzzd7b5ovlg1o8sp5ek'
    WHEN 'toro-albala-don-px-2019' THEN 'pago-jotron/productos/brdfmpdnqhxnnrdpxpjj'
    WHEN 'botani-moscatel-seco-2024' THEN 'pago-jotron/productos/vu9qoymcepic7h5wtwcb'
    WHEN 'taberner-2021' THEN 'pago-jotron/productos/xz7or9it1wm13xclznty'
    WHEN 'valdespino-fino-inocente' THEN 'pago-jotron/productos/sersieuc0ochzqmfdgj8'
    WHEN 'dry-sack-medium' THEN 'pago-jotron/productos/op6pqbqo2vw5z2onyesc'
    WHEN 'osborne-fino-quinta' THEN 'pago-jotron/productos/fviy0nzgsv00dqjhwoee'
    WHEN 'mioro-2025' THEN 'pago-jotron/productos/fci1wdqrb3rnyyc5br3m'
    WHEN 'melonera-payoya-negra-2021' THEN 'pago-jotron/productos/waopxzjizi6xgtezxlyr'
END
WHERE slug IN (
    'jotron-tinto-roble-2023',
    'jotron-moscatel-dulce-2022',
    'pasas-de-malaga-jotron-2025',
    'tio-pepe-fino',
    'solear-manzanilla',
    'lustau-san-emilio-pedro-ximenez',
    'alvear-fino-cb',
    'cortijo-los-aguilares-pinot-noir-2022',
    'jotron-moscatel-seco-2025',
    'vina-ab-amontillado',
    'leonor-palo-cortado',
    'la-gitana-manzanilla',
    'napoleon-amontillado',
    'lustau-don-nuno-oloroso',
    'alvear-pedro-ximenez-solera-1927',
    'toro-albala-don-px-2019',
    'botani-moscatel-seco-2024',
    'taberner-2021',
    'valdespino-fino-inocente',
    'dry-sack-medium',
    'osborne-fino-quinta',
    'mioro-2025',
    'melonera-payoya-negra-2021');

COMMIT;

SELECT CONCAT(COUNT(*), ' de 15 vinos extra en el catálogo') AS vinos FROM products WHERE slug IN ('jotron-moscatel-seco-2025', 'vina-ab-amontillado', 'leonor-palo-cortado', 'la-gitana-manzanilla', 'napoleon-amontillado', 'lustau-don-nuno-oloroso', 'alvear-pedro-ximenez-solera-1927', 'toro-albala-don-px-2019', 'botani-moscatel-seco-2024', 'taberner-2021', 'valdespino-fino-inocente', 'dry-sack-medium', 'osborne-fino-quinta', 'mioro-2025', 'melonera-payoya-negra-2021');

-- =====================================================================
-- Sexto estado (Entregado, con factura), sin escribir a user@jotron.com.
-- A mano, una sentencia cada vez y cambiando TU-CORREO por una dirección tuya:
--   1) UPDATE users SET email = 'TU-CORREO' WHERE email = 'user@jotron.com';
--   2) En el panel, como admin@: pasa el primer pedido «Enviado» a «Entregado».
--   3) UPDATE users SET email = 'user@jotron.com' WHERE email = 'TU-CORREO';
-- TU-CORREO no puede tener ya cuenta en la tienda.
-- =====================================================================
