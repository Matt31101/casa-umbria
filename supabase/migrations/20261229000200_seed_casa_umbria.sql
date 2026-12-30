-- ============================================================================
-- Casa Umbría · Datos iniciales (identidad, sala, carta y administrador)
-- ============================================================================

insert into public.restaurant_settings (
  id, name, legal_name, tagline, hero_kicker, hero_title, hero_subtitle, description,
  story_title, story_body, philosophy,
  chef_name, chef_role, chef_bio, chef_quote, chef_image_url,
  phone, email, whatsapp, instagram_url, address_line, city, postal_code, country,
  maps_url, latitude, longitude, timezone, currency,
  reservation_duration_minutes, booking_interval_minutes, max_party_size,
  min_advance_minutes, advance_booking_days, cancellation_policy
) values (
  1,
  'Casa Umbría',
  'Casa Umbría Restauración S.L.',
  'Cocina de raíz, fuego lento y memoria.',
  'Cocina de mercado y brasa de encina · Madrid',
  'La mesa donde el tiempo se detiene.',
  'Producto de temporada, fuego lento y una sala pensada para quedarse.',
  'Cocina mediterránea contemporánea, producto de temporada y brasa de encina en el corazón de Madrid. Una sala íntima de 56 plazas con mirador acristalado, terraza y salón reservado.',
  'Nacimos para cocinar despacio.',
  E'Casa Umbría nace de una idea sencilla: que una comida puede ser un lugar al que volver. Elegimos una casa de paredes gruesas y luz tamizada, pusimos una brasa de encina en el centro y dejamos que el producto de temporada marcara el ritmo.\n\nNo perseguimos la sorpresa por la sorpresa. Buscamos el punto exacto de un tomate de julio, el fondo profundo de un pescado de lonja y la conversación que se alarga cuando nadie tiene prisa por levantarse de la mesa.',
  'Producto de temporada, fuego de encina y técnica al servicio del sabor. Trabajamos con pequeños productores y huertos cercanos; cada mañana decidimos qué merece estar en la carta.',
  'Mateo Aranda',
  'Chef ejecutivo',
  'Formado entre fogones familiares y cocinas de referencia en España y Francia, Mateo entiende la cocina como un oficio de precisión y hospitalidad. Su cocina mira al Mediterráneo sin renunciar al fuego y a la memoria.',
  'La técnica sirve para no olvidar el sabor de casa.',
  '/images/chef.jpg',
  '+34 910 482 610',
  'reservas@casaumbria.es',
  '+34910482610',
  'https://www.instagram.com/casaumbria',
  'Calle de Alcalá, 42',
  'Madrid',
  '28014',
  'España',
  'https://www.google.com/maps/search/?api=1&query=Calle+de+Alcal%C3%A1+42+28014+Madrid',
  40.419300,
  -3.696000,
  'Europe/Madrid',
  'EUR',
  90,
  30,
  10,
  30,
  60,
  'Cancelación gratuita hasta 24 horas antes de la reserva. Para grupos de 6 o más personas, nuestro equipo te contactará para ultimar los detalles.'
)
on conflict (id) do nothing;

-- Horarios: lunes cerrado; martes a sábado dos servicios; domingo sólo almuerzo.
insert into public.opening_periods (day_of_week, label, open_time, close_time, sort_order) values
  (2, 'Almuerzo', '13:00', '16:00', 1),
  (2, 'Cena', '19:30', '23:30', 2),
  (3, 'Almuerzo', '13:00', '16:00', 1),
  (3, 'Cena', '19:30', '23:30', 2),
  (4, 'Almuerzo', '13:00', '16:00', 1),
  (4, 'Cena', '19:30', '23:30', 2),
  (5, 'Almuerzo', '13:00', '16:00', 1),
  (5, 'Cena', '19:30', '23:30', 2),
  (6, 'Almuerzo', '13:00', '16:00', 1),
  (6, 'Cena', '19:30', '23:30', 2),
  (0, 'Almuerzo', '13:00', '16:30', 1);

-- Zonas del plano (coordenadas sobre un lienzo de 1200 × 800)
insert into public.restaurant_areas (code, name, description, features, x, y, width, height, sort_order) values
  ('salon', 'Salón principal', 'Mesas junto al ventanal y rincones cálidos alrededor de la chimenea.', array['salon', 'ventana', 'tranquila', 'familiar'], 30, 30, 700, 470, 1),
  ('mirador', 'Mirador', 'Luz natural y vistas al jardín a través de sus ventanales.', array['ventana', 'tranquila', 'romantica'], 730, 30, 440, 470, 2),
  ('terraza', 'Terraza', 'Bajo la pérgola, entre buganvillas y brisa de tarde.', array['terraza', 'tranquila', 'familiar'], 30, 500, 580, 270, 3),
  ('privado', 'Salón reservado', 'Un espacio íntimo para celebraciones y mesas de grupo.', array['privado', 'grupos', 'tranquila'], 610, 500, 340, 270, 4);

-- 13 mesas · 56 plazas
insert into public.restaurant_tables (
  code, number, shape, capacity, area_id, location_label, features, x, y, width, height, rotation, sort_order
) values
  ('M01', 1, 'round', 2, (select id from public.restaurant_areas where code = 'salon'), 'Ventanal del jardín', array['ventana', 'tranquila', 'romantica'], 165, 155, 68, 68, 0, 1),
  ('M02', 2, 'square', 2, (select id from public.restaurant_areas where code = 'salon'), 'Ventanal del jardín', array['ventana', 'tranquila'], 315, 145, 72, 72, 0, 2),
  ('M03', 3, 'round', 4, (select id from public.restaurant_areas where code = 'salon'), 'Rincón del olivo', array['tranquila', 'familiar'], 160, 330, 88, 88, 0, 3),
  ('M04', 4, 'square', 4, (select id from public.restaurant_areas where code = 'salon'), 'Centro del salón', array['salon', 'familiar'], 315, 335, 90, 90, 0, 4),
  ('M05', 5, 'rectangular', 4, (select id from public.restaurant_areas where code = 'salon'), 'Ventanal norte', array['ventana', 'salon'], 540, 155, 140, 74, 0, 5),
  ('M06', 6, 'large', 8, (select id from public.restaurant_areas where code = 'salon'), 'Gran mesa del salón', array['salon', 'grupos', 'familiar'], 550, 350, 185, 88, 0, 6),
  ('M07', 7, 'round', 2, (select id from public.restaurant_areas where code = 'mirador'), 'Mirador exterior', array['ventana', 'romantica', 'tranquila'], 1080, 160, 68, 68, 0, 7),
  ('M08', 8, 'square', 4, (select id from public.restaurant_areas where code = 'mirador'), 'Balcón acristalado', array['ventana', 'tranquila'], 855, 190, 88, 88, 0, 8),
  ('M09', 9, 'rectangular', 4, (select id from public.restaurant_areas where code = 'mirador'), 'Mirador central', array['ventana', 'salon'], 1020, 345, 150, 76, 0, 9),
  ('M10', 10, 'round', 2, (select id from public.restaurant_areas where code = 'terraza'), 'Terraza, junto a la buganvilla', array['terraza', 'tranquila', 'romantica'], 130, 650, 68, 68, 0, 10),
  ('M11', 11, 'square', 4, (select id from public.restaurant_areas where code = 'terraza'), 'Terraza central', array['terraza', 'familiar'], 300, 652, 88, 88, 0, 11),
  ('M12', 12, 'rectangular', 6, (select id from public.restaurant_areas where code = 'terraza'), 'Pérgola de la terraza', array['terraza', 'grupos'], 495, 648, 140, 74, 0, 12),
  ('M13', 13, 'group', 10, (select id from public.restaurant_areas where code = 'privado'), 'Salón reservado', array['privado', 'grupos', 'tranquila'], 780, 655, 195, 86, 0, 13);

-- Categorías de la carta
insert into public.menu_categories (slug, name, description, sort_order) values
  ('entradas', 'Entradas', 'Para abrir la mesa y compartir el primer capítulo.', 1),
  ('principales', 'Platos principales', 'Nuestra cocina de fuego y temporada en platos de fondo.', 2),
  ('pastas', 'Pastas', 'Elaboradas cada mañana en nuestro obrador.', 3),
  ('carnes', 'Carnes', 'Cortes seleccionados, maduración cuidada y brasa de encina.', 4),
  ('pescados', 'Pescados', 'Lonja del día, fuego suave y cítricos de temporada.', 5),
  ('ensaladas', 'Ensaladas', 'Huerto cercano, hojas vivas y aliños ligeros.', 6),
  ('vegetarianos', 'Opciones vegetarianas', 'Verduras, legumbres y cereales con el mismo protagonismo.', 7),
  ('postres', 'Postres', 'Finales dulces, sencillos y hechos en casa.', 8),
  ('bebidas', 'Bebidas', 'Sin alcohol, para acompañar de principio a fin.', 9),
  ('vinos', 'Vinos', 'Una selección viva de pequeños productores.', 10),
  ('cocteles', 'Cócteles', 'Coctelería de autor alrededor del fuego y el huerto.', 11);

-- Carta (los alérgenos quedan vacíos hasta que el restaurante los verifique y declare)
insert into public.menu_items (
  category_id, slug, name, description, ingredients, price_cents, image_url, tags, allergens, is_available, is_featured, sort_order
) values
  -- Entradas
  ((select id from public.menu_categories where slug = 'entradas'), 'carpaccio-vaca-madurada', 'Carpaccio de vaca madurada',
   'Láminas finas de vaca madurada en casa, rúcula, alcaparras y parmesano curado en aceite de oliva virgen extra.',
   array['vaca madurada', 'rúcula', 'parmesano curado', 'alcaparras', 'aceite de oliva virgen extra', 'limón'],
   2200, '/images/menu/carpaccio-vaca-madurada.jpg', array['house_special'], array[]::text[], true, false, 1),
  ((select id from public.menu_categories where slug = 'entradas'), 'hummus-garrafon', 'Hummus de garrofón y tomate seco',
   'Crema sedosa de garrofón con tahini, pimentón de la Vera y aceite de albahaca, acompañada de pan de cristal.',
   array['garrofón', 'tahini', 'limón', 'pimentón de la Vera', 'tomate seco', 'pan de cristal'],
   1400, '/images/menu/hummus-garrafon.jpg', array['vegetarian'], array[]::text[], true, false, 2),

  -- Platos principales
  ((select id from public.menu_categories where slug = 'principales'), 'pichon-bresse', 'Pichón de Bresse lacado',
   'Pichón de Bresse lacado con miel de brezo, puré de apionabo y un jugo especiado reducido al momento.',
   array['pichón de Bresse', 'miel de brezo', 'apionabo', 'zanahoria', 'vino tinto', 'especias'],
   3800, '/images/menu/pichon-bresse.jpg', array['chef', 'house_special'], array[]::text[], true, true, 1),
  ((select id from public.menu_categories where slug = 'principales'), 'arroz-caldoso-gamba-roja', 'Arroz caldoso de gamba roja',
   'Arroz bomba cocido al momento con fumet de gamba roja, azafrán y una punta de alioli suave.',
   array['arroz bomba', 'gamba roja', 'fumet de pescado', 'azafrán', 'tomate', 'ajo', 'aceite de oliva'],
   2900, '/images/menu/arroz-caldoso-gamba-roja.jpg', array['chef'], array[]::text[], true, false, 2),

  -- Pastas
  ((select id from public.menu_categories where slug = 'pastas'), 'pappardelle-tartufo', 'Pappardelle al tartufo',
   'Pasta fresca de huevo con mantequilla noisette, parmesano y láminas de trufa negra de temporada.',
   array['sémola de trigo duro', 'huevo', 'mantequilla', 'parmesano', 'trufa negra'],
   2800, '/images/menu/pappardelle-tartufo.jpg', array['chef', 'vegetarian'], array[]::text[], true, true, 1),
  ((select id from public.menu_categories where slug = 'pastas'), 'fideos-gambas-rojas', 'Fideos artesanos con gambas rojas',
   'Fideos finos salteados al wok con gambas rojas, tomate confitado, ajo laminado y aceite de hierbas.',
   array['fideos de trigo', 'gambas rojas', 'tomate confitado', 'ajo', 'aceite de oliva', 'hierbas frescas'],
   2700, '/images/menu/fideos-gambas-rojas.jpg', array[]::text[], array[]::text[], true, false, 2),
  ((select id from public.menu_categories where slug = 'pastas'), 'penne-arrabbiata', 'Penne rigate all''arrabbiata',
   'Pasta corta con salsa de tomate San Marzano, ajo, guindilla y albahaca fresca.',
   array['sémola de trigo duro', 'tomate San Marzano', 'ajo', 'guindilla', 'albahaca', 'aceite de oliva virgen extra'],
   1900, '/images/menu/penne-arrabbiata.jpg', array['vegan'], array[]::text[], true, false, 3),

  -- Carnes
  ((select id from public.menu_categories where slug = 'carnes'), 'solomillo-ternera-gallega', 'Solomillo de ternera gallega a la brasa',
   'Solomillo de ternera gallega madurada 30 días, tomate asado, patata confitada y jugo de carne.',
   array['ternera gallega', 'tomate', 'patata', 'cebolla', 'vino tinto', 'mantequilla'],
   3600, '/images/menu/solomillo-ternera-gallega.jpg', array['chef'], array[]::text[], true, false, 1),
  ((select id from public.menu_categories where slug = 'carnes'), 'entrecot-madurado', 'Entrecot madurado con patatas paja',
   'Entrecot madurado en cámara propia, patatas paja al romero y mantequilla de ajo negro.',
   array['entrecot de vaca', 'patata', 'romero', 'ajo negro', 'mantequilla'],
   3200, '/images/menu/entrecot-madurado.jpg', array[]::text[], array[]::text[], true, false, 2),
  ((select id from public.menu_categories where slug = 'carnes'), 'chuleta-cerdo-iberico', 'Chuleta de cerdo ibérico',
   'Chuleta de cerdo ibérico a la brasa con brócoli salteado, patata panadera y salsa de pimienta verde.',
   array['cerdo ibérico', 'brócoli', 'patata', 'cebolla', 'pimienta verde', 'nata'],
   2900, '/images/menu/chuleta-cerdo-iberico.jpg', array[]::text[], array[]::text[], true, false, 3),

  -- Pescados
  ((select id from public.menu_categories where slug = 'pescados'), 'lubina-salvaje-brasa', 'Lubina salvaje a la brasa',
   'Lubina salvaje del día a la brasa, ensalada de hinojo y naranja, y pan de masa madre tostado.',
   array['lubina salvaje', 'hinojo', 'naranja', 'aceite de oliva', 'pan de masa madre'],
   3400, '/images/menu/lubina-salvaje-brasa.jpg', array['chef'], array[]::text[], true, true, 1),
  ((select id from public.menu_categories where slug = 'pescados'), 'salmon-salvaje-brasa', 'Salmón salvaje a la brasa',
   'Salmón salvaje cocinado a baja temperatura y terminado en brasa, verduras al wok y beurre blanc de cítricos.',
   array['salmón salvaje', 'calabacín', 'zanahoria', 'puerro', 'mantequilla', 'limón'],
   3100, '/images/menu/salmon-salvaje-brasa.jpg', array[]::text[], array[]::text[], true, false, 2),
  ((select id from public.menu_categories where slug = 'pescados'), 'gambas-rojas-romero', 'Gambas rojas al aroma de romero',
   'Gambas rojas salteadas con aceite de oliva, ajo laminado, romero fresco y unas gotas de limón.',
   array['gambas rojas', 'ajo', 'romero', 'limón', 'aceite de oliva virgen extra'],
   2600, '/images/menu/gambas-rojas-romero.jpg', array['house_special'], array[]::text[], true, false, 3),

  -- Ensaladas
  ((select id from public.menu_categories where slug = 'ensaladas'), 'ensalada-aguacate-huerto', 'Ensalada de aguacate y brotes del huerto',
   'Aguacate, tomate de temporada, brotes tiernos, garbanzos tostados y vinagreta de limón.',
   array['aguacate', 'tomate', 'brotes tiernos', 'garbanzos', 'cebolla roja', 'limón', 'aceite de oliva'],
   1600, '/images/menu/ensalada-aguacate-huerto.jpg', array['vegan'], array[]::text[], true, false, 1),
  ((select id from public.menu_categories where slug = 'ensaladas'), 'ensalada-quinoa-verduras', 'Ensalada de quinoa y verduras asadas',
   'Quinoa aliñada con cítricos, aguacate, huevo de corral, verduras asadas y semillas tostadas.',
   array['quinoa', 'aguacate', 'huevo', 'calabaza', 'brócoli', 'sésamo', 'limón'],
   1700, '/images/menu/ensalada-quinoa-verduras.jpg', array['vegetarian'], array[]::text[], true, false, 2),

  -- Opciones vegetarianas
  ((select id from public.menu_categories where slug = 'vegetarianos'), 'verduras-huerto-vapor', 'Verduras del huerto al vapor de hierbas',
   'Alcachofa, judía verde, zanahoria y remolacha con quinoa tostada, aceite de laurel y hierbas frescas.',
   array['alcachofa', 'judía verde', 'zanahoria', 'remolacha', 'quinoa', 'laurel', 'hierbas frescas'],
   2200, '/images/menu/verduras-huerto-vapor.jpg', array['vegan', 'chef'], array[]::text[], true, false, 1),
  ((select id from public.menu_categories where slug = 'vegetarianos'), 'tofu-dorado-wok', 'Tofu dorado al wok con tomate confitado',
   'Dados de tofu salteados al wok con tomate confitado, jengibre, sésamo y albahaca fresca.',
   array['tofu', 'tomate confitado', 'jengibre', 'sésamo', 'albahaca', 'aceite de sésamo'],
   1900, '/images/menu/tofu-dorado-wok.jpg', array['vegan'], array[]::text[], true, false, 2),

  -- Postres
  ((select id from public.menu_categories where slug = 'postres'), 'pastel-vainilla-frambuesas', 'Pastel de vainilla y frambuesas frescas',
   'Bizcocho ligero de vainilla, nata montada y frambuesas frescas con un toque de azúcar glas.',
   array['huevo', 'harina de trigo', 'azúcar', 'vainilla', 'nata', 'frambuesa'],
   1100, '/images/menu/pastel-vainilla-frambuesas.jpg', array['vegetarian'], array[]::text[], true, false, 1),
  ((select id from public.menu_categories where slug = 'postres'), 'helado-vainilla-caramelo', 'Helado de vainilla, caramelo salado y cacao',
   'Helado artesano de vainilla de Madagascar, caramelo salado y crujiente de cacao.',
   array['leche', 'nata', 'vainilla de Madagascar', 'azúcar', 'caramelo salado', 'cacao'],
   1000, '/images/menu/helado-vainilla-caramelo.jpg', array['vegetarian'], array[]::text[], true, false, 2),
  ((select id from public.menu_categories where slug = 'postres'), 'panna-cotta-fresas', 'Panna cotta de vainilla con fresas a la albahaca',
   'Panna cotta sedosa de vainilla con fresas maceradas en albahaca y azúcar de caña.',
   array['nata', 'leche', 'vainilla', 'azúcar', 'fresas', 'albahaca'],
   1000, '/images/menu/panna-cotta-fresas.jpg', array['vegetarian'], array[]::text[], true, false, 3),

  -- Bebidas
  ((select id from public.menu_categories where slug = 'bebidas'), 'agua-mineral', 'Agua mineral de manantial',
   'Agua mineral natural sin gas, servida bien fría. Botella de 75 cl.',
   array['agua mineral natural'],
   350, '/images/menu/agua-mineral.jpg', array[]::text[], array[]::text[], true, false, 1),
  ((select id from public.menu_categories where slug = 'bebidas'), 'cafe-especialidad', 'Café de especialidad',
   'Café de origen de tueste medio, solo o con un chorrito de leche.',
   array['café de especialidad'],
   250, '/images/menu/cafe-especialidad.jpg', array[]::text[], array[]::text[], true, false, 2),
  ((select id from public.menu_categories where slug = 'bebidas'), 'limonada-hierbabuena', 'Limonada de hierbabuena y jengibre',
   'Limón exprimido al momento, hierbabuena fresca, jengibre y un punto de azúcar de caña.',
   array['limón', 'hierbabuena', 'jengibre', 'azúcar de caña', 'agua'],
   500, '/images/menu/limonada-hierbabuena.jpg', array['vegan'], array[]::text[], true, false, 3),

  -- Vinos
  ((select id from public.menu_categories where slug = 'vinos'), 'tinto-autor-ribera', 'Tinto de autor — Ribera del Duero',
   'Botella de 75 cl. Tempranillo y tinto fino de viñedos de altura; fruta negra madura, especias dulces y tanino sedoso.',
   array['tempranillo', 'tinto fino'],
   4800, '/images/menu/tinto-autor-ribera.jpg', array[]::text[], array[]::text[], true, false, 1),
  ((select id from public.menu_categories where slug = 'vinos'), 'tinto-guarda-rioja', 'Tinto de guarda — Rioja Alavesa',
   'Botella de 75 cl. Tempranillo con crianza en barrica de roble francés; ciruela, balsámicos y final largo.',
   array['tempranillo', 'roble francés'],
   4600, '/images/menu/tinto-guarda-rioja.jpg', array[]::text[], array[]::text[], true, false, 2),
  ((select id from public.menu_categories where slug = 'vinos'), 'champagne-brut-nature', 'Champagne brut nature — Côte des Blancs',
   'Botella de 75 cl. Chardonnay de suelo calcáreo; cítricos, manzana asada y burbuja fina. Sin azúcar añadido.',
   array['chardonnay'],
   9500, '/images/menu/champagne-brut-nature.jpg', array[]::text[], array[]::text[], true, false, 3),

  -- Cócteles
  ((select id from public.menu_categories where slug = 'cocteles'), 'old-fashioned-brezo', 'Old Fashioned de brezo y romero',
   'Bourbon infusionado con romero, miel de brezo, bitter de naranja y piel de cítrico tostada.',
   array['bourbon', 'miel de brezo', 'romero', 'bitter de naranja', 'naranja'],
   1400, '/images/menu/old-fashioned-brezo.jpg', array['house_special'], array[]::text[], true, false, 1),
  ((select id from public.menu_categories where slug = 'cocteles'), 'negroni-naranja-tostada', 'Negroni de naranja tostada',
   'Gin London dry, vermut rojo, bitter de naranja tostada y aceite esencial de piel de naranja.',
   array['gin', 'vermut rojo', 'bitter de naranja', 'naranja'],
   1400, '/images/menu/negroni-naranja-tostada.jpg', array['house_special'], array[]::text[], true, false, 2),
  ((select id from public.menu_categories where slug = 'cocteles'), 'spritz-moras-sauco', 'Spritz de moras, saúco y cítricos',
   'Prosecco, licor de saúco, moras frescas, limón y un golpe de soda.',
   array['prosecco', 'licor de saúco', 'mora', 'limón', 'soda'],
   1200, '/images/menu/spritz-moras-sauco.jpg', array['house_special'], array[]::text[], true, false, 3);

-- Administrador inicial (cambiar la contraseña en producción)
do $$
declare
  v_user_id uuid;
  v_email text := 'admin@casaumbria.es';
begin
  select id into v_user_id from auth.users where email = v_email limit 1;

  if v_user_id is null then
    v_user_id := '11111111-1111-4111-8111-111111111111';

    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, email_change, email_change_token_new, recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000',
      v_user_id,
      'authenticated',
      'authenticated',
      v_email,
      extensions.crypt('CasaUmbria#2026', extensions.gen_salt('bf', 10)),
      now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"full_name":"Equipo Casa Umbría"}'::jsonb,
      now(),
      now(),
      '',
      '',
      '',
      ''
    );

    insert into auth.identities (
      id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
    ) values (
      gen_random_uuid(), v_user_id,
      jsonb_build_object('sub', v_user_id::text, 'email', v_email, 'email_verified', true, 'phone_verified', false),
      'email', v_user_id::text, null, now(), now()
    );
  end if;

  insert into public.admin_users (user_id, note)
  values (v_user_id, 'Administrador inicial')
  on conflict (user_id) do nothing;
end;
$$;
