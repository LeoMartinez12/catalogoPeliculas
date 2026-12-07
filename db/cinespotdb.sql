CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    correo VARCHAR(120) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    membresia VARCHAR(20) DEFAULT 'Ninguna' CHECK (membresia IN ('Ninguna', 'Mensual', 'Anual')),
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE catalogo (
    id SERIAL PRIMARY KEY,
    titulo VARCHAR(150) NOT NULL,
    tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('Películas', 'Series')),
    genero VARCHAR(100) NOT NULL,
    imagen VARCHAR(255) NOT NULL,
    sinopsis TEXT NOT NULL,
    anio INT NOT NULL,
    precio DECIMAL(10, 2) NOT NULL DEFAULT 59.00
);

CREATE TABLE favoritos (
    usuario_id INT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    catalogo_id INT NOT NULL REFERENCES catalogo(id) ON DELETE CASCADE,
    fecha_agregado TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (usuario_id, catalogo_id)
);

CREATE TABLE compras (
    id SERIAL PRIMARY KEY,
    usuario_id INT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    catalogo_id INT NULL REFERENCES catalogo(id) ON DELETE SET NULL,
    tipo_compra VARCHAR(30) NOT NULL CHECK (tipo_compra IN ('Individual', 'Membresía Mensual', 'Membresía Anual')),
    monto DECIMAL(10, 2) NOT NULL,
    fecha_compra TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO catalogo (titulo, tipo, genero, imagen, sinopsis, anio, precio) VALUES
('Interstellar', 'Películas', 'Ciencia ficción', '/portadas/interstellar-366875261-large.jpg', 'Un equipo de exploradores viaja a través de un agujero de gusano en el espacio en un intento por asegurar la supervivencia de la humanidad.', 2014, 69.00),
('Stranger Things', 'Series', 'Misterio', '/portadas/stranger_things-875025085-large.jpg', 'Cuando un niño desaparece, un pequeño pueblo descubre un misterio que involucra experimentos secretos y fuerzas sobrenaturales.', 2016, 89.00),
('La Máscara', 'Películas', 'Comedia', '/portadas/the_mask-746858956-large.jpg', 'Un tímido empleado bancario encuentra una antigua máscara mágica que lo transforma en un excéntrico e invencible personaje de caricatura.', 1994, 49.00),
('Breaking Bad', 'Series', 'Crimen · Drama', '/portadas/breaking_bad-504442815-large.jpg', 'Un profesor de química diagnosticado con cáncer de pulmón inoperable recurre a la fabricación y venta de metanfetamina para asegurar el futuro de su familia.', 2008, 99.00),
('Inception', 'Películas', 'Acción · Ciencia ficción', '/portadas/inception-652954101-large.jpg', 'Un ladrón que roba secretos corporativos a través del uso de la tecnología de compartir sueños recibe la tarea inversa de implantar una idea en la mente de un director ejecutivo.', 2010, 59.00),
('Dark', 'Series', 'Ciencia ficción · Thriller', '/portadas/dark-111203947-large.jpg', 'La desaparición de dos niños en un pueblo alemán expone las dobles vidas y las relaciones fracturadas entre cuatro familias a través de distintas épocas.', 2017, 79.00),
('The Dark Knight', 'Películas', 'Acción · Crimen', '/portadas/the_dark_knight-102763119-large.jpg', 'Cuando la amenaza conocida como el Joker causa estragos y caos en Gotham, Batman debe aceptar una de las mayores pruebas psicológicas y físicas para combatir la injusticia.', 2008, 59.00),
('The Last of Us', 'Series', 'Drama · Aventura', '/portadas/the_last_of_us_season_2-822546434-large.jpg', 'Veinte años después de que la civilización moderna fuera destruida por un hongo mutante, un sobreviviente endurecido es contratado para sacar de contrabando a una joven de una zona de cuarentena.', 2023, 89.00),
('Spider-Man: Across the Spider-Verse', 'Películas', 'Animación · Aventura', '/portadas/spider_man_across_the_spider_verse-257260163-large.jpg', 'Miles Morales se embarca en una aventura épica a través del multiverso junto a Gwen Stacy y un nuevo equipo de Spider-People para enfrentar a un villano más poderoso que nunca.', 2023, 69.00),
('The Mandalorian', 'Series', 'Ciencia ficción · Aventura', '/portadas/the_mandalorian-299892082-large.jpg', 'Los viajes de un cazarrecompensas solitario en los confines de la galaxia, lejos de la autoridad de la Nueva República, tras aceptar proteger a una misteriosa criatura.', 2019, 79.00),
('Dune: Parte Dos', 'Películas', 'Ciencia ficción · Aventura', '/portadas/dune_part_two-802143593-large.jpg', 'Paul Atreides se une a Chani y a los Fremen mientras busca venganza contra los conspiradores que destruyeron a su familia y enfrenta una difícil elección entre el amor y el destino del universo.', 2024, 79.00),
('Severance', 'Series', 'Thriller · Misterio', '/portadas/severance-462105884-large.jpg', 'Mark lidera un equipo de oficina cuyos recuerdos han sido divididos quirúrgicamente entre su vida laboral y su vida personal, comenzando a descubrir la verdad detrás de su empresa.', 2022, 79.00),
('Parasite', 'Películas', 'Thriller · Drama', '/portadas/gisaengchung-432616131-large.jpg', 'La codicia y la discriminación de clases amenazan la recién formada relación simbiótica entre la adinerada familia Park y el empobrecido clan Kim.', 2019, 59.00),
('Arcane', 'Series', 'Animación · Fantasía', '/portadas/arcane_league_of_legends-624235408-large.jpg', 'En medio de las crecientes tensiones entre la utópica ciudad de Piltover y el oprimido submundo de Zaun, dos hermanas luchan en bandos opuestos de una guerra entre tecnologías mágicas.', 2021, 79.00),
('Oppenheimer', 'Películas', 'Drama · Historia', '/portadas/oppenheimer-828933592-large.jpg', 'La historia del físico teórico estadounidense J. Robert Oppenheimer y su papel crucial en el desarrollo de las primeras armas nucleares durante el Proyecto Manhattan.', 2023, 69.00),
('The Witcher', 'Series', 'Fantasía · Acción', '/portadas/the_witcher-656476452-large.jpg', 'Geralt de Rivia, un cazador de monstruos mutante solitario, lucha por encontrar su lugar en un mundo donde las personas suelen ser más perversas que las bestias.', 2019, 79.00),
('Coco', 'Películas', 'Animación · Familia', '/portadas/coco-155051069-large.jpg', 'El aspirante a músico Miguel se enfrenta a la prohibición ancestral de su familia sobre la música y entra en la Tierra de los Muertos para encontrar a su tatarabuelo, un legendario cantante.', 2017, 49.00),
('Chernobyl', 'Series', 'Drama · Historia', '/portadas/chernobyl-183665235-large.jpg', 'Dramatización de la historia real del desastre nuclear ocurrido en abril de 1986 en la Unión Soviética y los sacrificios realizados para salvar a Europa de una catástrofe inimaginable.', 2019, 69.00),
('Blade Runner 2049', 'Películas', 'Ciencia ficción · Misterio', '/portadas/blade_runner_2049-681477614-large.jpg', 'El descubrimiento de un secreto enterrado durante mucho tiempo por parte del joven Blade Runner K lo lleva a buscar a Rick Deckard, un antiguo agente desaparecido hace treinta años.', 2017, 59.00),
('The Bear', 'Series', 'Drama · Comedia', '/portadas/the_bear-866459077-large.jpg', 'Un joven chef procedente del mundo de la alta cocina regresa a Chicago para dirigir la tienda de sándwiches de su familia tras una tragedia personal.', 2022, 79.00);