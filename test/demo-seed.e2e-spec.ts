import { execSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import {
  DEMO_COMPLEMENTARY_PRODUCTS,
  DEMO_PRODUCTS,
  DEMO_STORES,
} from './../prisma/demo/data';
import { readDemoOptions, seedDemo } from './../prisma/demo/seed-demo';
import { DEMO_ASSETS_DIR } from './../src/demo-assets/demo-assets';
import { seedOfficialCategories } from './../src/categories/official-categories';
import { PrismaService } from './../src/prisma/prisma.service';
import { createTestApp, resetDatabase } from './create-test-app';

const PASSWORD = 'senha-de-teste-local';
const API_URL = 'http://localhost:3001';
const LOCAL_URL = 'postgresql://someone@localhost:5432/any_test';

// Name, price, available, store and category. Written out here, not imported,
// so a wrong value fails the test.
const EXPECTED_PRODUCTS = [
  ['Computador Lenovo', '3899.99', true, 'Repiit', 'notebooks'],
  ['Computador Samsung', '8549.99', false, 'Repiit', 'notebooks'],
  ['Smart TV Philips', '1229.00', true, 'Repiit', 'tvs'],
  ['iPhone 15', '4769.10', true, 'Bersay', 'eletronicos'],
  ['Xbox Series X', '3599.99', true, 'Hobby', 'eletronicos'],
  ['Macbook Air', '15899.99', true, 'Repiit', 'eletronicos'],
  ['iPhone 16', '4598.99', false, 'Bersay', 'eletronicos'],
  ['S25 Ultra', '5769.10', true, 'Bersay', 'eletronicos'],
  ['iPad', '7859.00', true, 'Bersay', 'eletronicos'],
  ['Headset Gamer', '899.99', false, 'Hobby', 'eletronicos'],
  ['Nintendo Switch 2', '4799.99', false, 'Hobby', 'eletronicos'],
  ['JBL', '1399.00', true, 'Repiit', 'eletronicos'],
  ['Xbox Series S', '1499.99', true, 'Hobby', 'eletronicos'],
  ['Lápis Labial', '139.90', true, 'Rare Beauty', 'beleza'],
  ['Contorno', '289.90', true, 'Creamy Skincare', 'beleza'],
  ['Iluminador', '249.90', true, 'Rare Beauty', 'beleza'],
  ['Primer', '139.00', true, 'Rare Beauty', 'beleza'],
  ['Máscara de Cílios', '109.99', true, 'Creamy Skincare', 'beleza'],
  ['Mini Blush', '99.99', false, 'Rare Beauty', 'beleza'],
  ['Pó Compacto', '119.50', true, 'Creamy Skincare', 'beleza'],
  ['Perfume Rare', '599.90', true, 'Rare Beauty', 'beleza'],
  ['Bronzer', '254.99', true, 'Rare Beauty', 'beleza'],
  ['Bruma Facial', '149.00', false, 'Rare Beauty', 'beleza'],
  ['Batom', '179.00', true, 'Creamy Skincare', 'beleza'],
  ['Blush', '199.99', false, 'Rare Beauty', 'beleza'],
  ['Gel Perfumado', '179.99', true, 'Rare Beauty', 'beleza'],
  ['Brownie Meio Amargo', '4.70', true, 'CJR', 'mercado'],
  ['Brownie Tradicional', '3.80', false, 'CJR', 'mercado'],
  ['Nozes', '29.99', true, 'd’carts & baskets', 'mercado'],
  ['Banana', '3.99', true, 'Maumar', 'mercado'],
  ['Limão Siciliano', '17.99', false, 'Maumar', 'mercado'],
  ['Leite', '4.99', true, 'd’carts & baskets', 'mercado'],
  ['Manteiga', '23.99', true, 'd’carts & baskets', 'mercado'],
  ['Leite Condensado', '7.99', true, 'd’carts & baskets', 'mercado'],
  ['Coca-Cola', '3.99', true, 'd’carts & baskets', 'mercado'],
  ['Farinha de Trigo', '6.99', true, 'd’carts & baskets', 'mercado'],
  ['Camiseta Básica', '49.90', true, 'Amoca', 'moda'],
  ['Calça Jeans', '129.90', true, 'Amoca', 'moda'],
  ['Tênis Casual', '249.90', true, 'SneakerStore', 'moda'],
  ['Bolsa de Couro', '189.90', false, 'Melina Couture', 'moda'],
  ['Óculos de Sol', '99.90', true, 'Melina Couture', 'moda'],
  ['Luminária de Mesa', '89.90', true, 'Mini Reno', 'casa'],
  ['Vaso de Planta', '39.90', true, 'Mini Reno', 'casa'],
  ['Caneca de Cerâmica', '29.90', true, 'Mini Reno', 'casa'],
  ['Almofada Decorativa', '59.90', true, 'Fluffy House', 'casa'],
  ['Jogo de Toalhas', '79.90', false, 'Fluffy House', 'casa'],
  ['Termômetro Digital', '34.90', true, 'Be Well', 'farmacia'],
  ['Curativos Adesivos', '8.99', true, 'Be Well', 'farmacia'],
  ['Álcool em Gel', '12.50', true, 'Be Well', 'farmacia'],
  ['Escova de Dentes', '9.90', false, 'Be Well', 'farmacia'],
  ['Protetor Solar', '49.90', true, 'Be Well', 'farmacia'],
  ['Xadrez', '89.90', true, 'Hobby', 'jogos'],
  ['Baralho', '14.90', true, 'Hobby', 'jogos'],
  ['Dominó', '29.90', true, 'Hobby', 'jogos'],
  ['Dados', '9.90', true, 'Hobby', 'jogos'],
  ['Controle sem Fio', '249.90', false, 'Hobby', 'jogos'],
  ['Urso de Pelúcia', '79.90', true, 'Poplr', 'brinquedos'],
  ['Blocos de Montar', '99.90', true, 'Poplr', 'brinquedos'],
  ['Pião', '14.90', true, 'Poplr', 'brinquedos'],
  ['Carrinho de Brinquedo', '34.90', false, 'Poplr', 'brinquedos'],
  ['Cubo Mágico', '24.90', true, 'Poplr', 'brinquedos'],
];

describe('Demo seed options', () => {
  const asked = {
    SEED_DEMO: 'true',
    SEED_DEMO_PASSWORD: PASSWORD,
    DATABASE_URL: LOCAL_URL,
  };

  it('is off unless SEED_DEMO is exactly "true"', () => {
    for (const SEED_DEMO of [undefined, '', 'false', '1', 'TRUE']) {
      expect(readDemoOptions({ ...asked, SEED_DEMO })).toBeNull();
    }
    expect(readDemoOptions(asked)).toEqual({
      password: PASSWORD,
      publicApiUrl: 'http://localhost:3001',
    });
  });

  it('builds the image URLs from PUBLIC_API_URL or PORT', () => {
    expect(readDemoOptions({ ...asked, PORT: '3003' })?.publicApiUrl).toBe(
      'http://localhost:3003',
    );
    expect(
      readDemoOptions({ ...asked, PUBLIC_API_URL: 'https://api.exemplo.com/' })
        ?.publicApiUrl,
    ).toBe('https://api.exemplo.com');
    expect(() =>
      readDemoOptions({ ...asked, PUBLIC_API_URL: 'api.exemplo.com' }),
    ).toThrow('PUBLIC_API_URL');
  });

  it('is refused in production', () => {
    expect(() => readDemoOptions({ ...asked, NODE_ENV: 'production' })).toThrow(
      'production',
    );
  });

  it.each([
    'postgresql://someone@db.example.com:5432/app',
    'postgresql://someone@10.0.0.5:5432/app',
    'postgresql://someone@localhost:5432/app?host=db.example.com',
    'not a url',
    undefined,
  ])('is refused for the database %s', (DATABASE_URL) => {
    expect(() => readDemoOptions({ ...asked, DATABASE_URL })).toThrow(
      /localhost|DATABASE_URL/,
    );
  });

  it.each([undefined, '', 'curta12', 'ç'.repeat(37)])(
    'is refused with the password %s, without printing it',
    (SEED_DEMO_PASSWORD) => {
      expect(() => readDemoOptions({ ...asked, SEED_DEMO_PASSWORD })).toThrow(
        /^SEED_DEMO needs SEED_DEMO_PASSWORD with at least 8/,
      );
    },
  );
});

describe('Demo seed (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;

  const http = () => request(app.getHttpServer());
  const run = (publicApiUrl = API_URL) =>
    seedDemo(prisma, { password: PASSWORD, publicApiUrl });

  const snapshot = async () => ({
    categories: await prisma.category.findMany({ orderBy: { id: 'asc' } }),
    users: await prisma.user.findMany({ orderBy: { id: 'asc' } }),
    stores: await prisma.store.findMany({ orderBy: { id: 'asc' } }),
    products: await prisma.product.findMany({ orderBy: { id: 'asc' } }),
    images: await prisma.productImage.findMany({ orderBy: { id: 'asc' } }),
  });

  // No filler rows: these tables stay empty.
  const expectNoExtras = async () => {
    expect(await prisma.storeRating.count()).toBe(0);
    expect(await prisma.productRating.count()).toBe(0);
    expect(await prisma.ratingComment.count()).toBe(0);
  };

  beforeAll(async () => {
    ({ app, prisma } = await createTestApp());
  });

  beforeEach(async () => {
    await resetDatabase(prisma);
    await seedOfficialCategories(prisma);
  });

  afterAll(async () => {
    await resetDatabase(prisma);
    await app.close();
  });

  it('creates the subcategories, and one owner for each store', async () => {
    const summary = await run();

    expect(summary).toMatchObject({
      subcategoriesCreated: 5,
      usersCreated: 19,
    });
    const parent = await http()
      .get('/categories/by-slug/eletronicos')
      .expect(200);
    expect(
      parent.body.subcategories.map((item: { slug: string }) => item.slug),
    ).toEqual(['acessorios', 'celulares', 'notebooks', 'outros', 'tvs']);

    const stores = await prisma.store.findMany({
      include: { owner: true, category: true },
      orderBy: { id: 'asc' },
    });
    expect(
      stores.map((store) => [
        store.name,
        store.owner.email,
        store.category.slug,
        store.logoUrl,
      ]),
    ).toEqual([
      [
        'CJR',
        'demo.cjr@example.com',
        'mercado',
        `${API_URL}/demo-assets/lojas/cjr.png`,
      ],
      [
        'Maumar',
        'demo.maumar@example.com',
        'mercado',
        `${API_URL}/demo-assets/lojas/maumar.png`,
      ],
      [
        'Mini Reno',
        'demo.mini-reno@example.com',
        'casa',
        `${API_URL}/demo-assets/lojas/mini-reno.png`,
      ],
      [
        'Rare Beauty',
        'demo.rare-beauty@example.com',
        'beleza',
        `${API_URL}/demo-assets/lojas/rare-beauty.png`,
      ],
      [
        'The Croc Brew',
        'demo.the-cro-brew@example.com',
        'mercado',
        `${API_URL}/demo-assets/lojas/the-cro-brew.png`,
      ],
      [
        'Amoca',
        'demo.amoca@example.com',
        'moda',
        `${API_URL}/demo-assets/lojas/amoca.png`,
      ],
      [
        'Creamy Skincare',
        'demo.creamy-skincare@example.com',
        'beleza',
        `${API_URL}/demo-assets/lojas/creamy-skincare.png`,
      ],
      [
        'SneakerStore',
        'demo.sneakerstore@example.com',
        'moda',
        `${API_URL}/demo-assets/lojas/sneakerstore.png`,
      ],
      [
        'd’carts & baskets',
        'demo.dcarts-baskets@example.com',
        'mercado',
        `${API_URL}/demo-assets/lojas/dcarts-baskets.png`,
      ],
      [
        'Repiit',
        'demo.repiit@example.com',
        'eletronicos',
        `${API_URL}/demo-assets/lojas/repiit.png`,
      ],
      [
        'Fluffy House',
        'demo.fluffy-house@example.com',
        'casa',
        `${API_URL}/demo-assets/lojas/fluffy-house.png`,
      ],
      [
        'Melina Couture',
        'demo.melina-couture@example.com',
        'moda',
        `${API_URL}/demo-assets/lojas/melina-couture.png`,
      ],
      [
        'Electree',
        'demo.electree@example.com',
        'eletronicos',
        `${API_URL}/demo-assets/lojas/electree.png`,
      ],
      [
        'Roots',
        'demo.roots@example.com',
        'beleza',
        `${API_URL}/demo-assets/lojas/roots.png`,
      ],
      [
        'Whiskers',
        'demo.whiskers@example.com',
        'mercado',
        `${API_URL}/demo-assets/lojas/whiskers.png`,
      ],
      [
        'Bersay',
        'demo.bersay@example.com',
        'eletronicos',
        `${API_URL}/demo-assets/lojas/bersay.png`,
      ],
      [
        'Hobby',
        'demo.hobby@example.com',
        'jogos',
        `${API_URL}/demo-assets/lojas/hobby.png`,
      ],
      [
        'Be Well',
        'demo.be-well@example.com',
        'farmacia',
        `${API_URL}/demo-assets/lojas/be-well.png`,
      ],
      [
        'Poplr',
        'demo.poplr@example.com',
        'brinquedos',
        `${API_URL}/demo-assets/lojas/poplr.png`,
      ],
    ]);
    expect(await prisma.user.count()).toBe(19);
    await expectNoExtras();
  });

  it('creates the products with the price and availability of the frame', async () => {
    await expect(run()).resolves.toMatchObject({
      productsCreated: EXPECTED_PRODUCTS.length,
    });

    const products = await prisma.product.findMany({
      include: { store: true, category: true },
      orderBy: { id: 'asc' },
    });
    expect(
      products.map((product) => [
        product.name,
        product.price.toFixed(2),
        product.stock > 0,
        product.store.name,
        product.category.slug,
      ]),
    ).toEqual(EXPECTED_PRODUCTS);
    expect(products.every((product) => [0, 10].includes(product.stock))).toBe(
      true,
    );

    const notebooks = await prisma.category.findUniqueOrThrow({
      where: { slug: 'notebooks' },
    });
    const listed = await http()
      .get(`/products?categoryId=${notebooks.id}`)
      .expect(200);
    expect(
      listed.body.map((item: { name: string; stock: number }) => [
        item.name,
        item.stock,
      ]),
    ).toEqual([
      ['Computador Lenovo', 10],
      ['Computador Samsung', 0],
    ]);
    expect(
      products
        .filter((product) => product.description !== null)
        .map((product) => [product.name, product.description]),
    ).toEqual([
      ['Nozes', 'Preço por kg.'],
      ['Banana', 'Preço por kg.'],
      ['Limão Siciliano', 'Preço por kg.'],
    ]);
    await expectNoExtras();
  });

  it('links products as in Figma, and the others by root category', async () => {
    await run();

    const products = await prisma.product.findMany({
      include: {
        store: { include: { category: true } },
        category: { include: { parentCategory: true } },
      },
    });
    // Hobby stands for Jogos but sells the consoles Figma shows with its badge.
    for (const product of products.filter((p) => p.store.name !== 'Hobby')) {
      const root = product.category.parentCategory ?? product.category;
      expect([product.name, product.store.category.slug]).toEqual([
        product.name,
        root.slug,
      ]);
    }
    // Only these links have no store badge on any Figma card.
    expect(
      DEMO_PRODUCTS.filter(
        (product) =>
          product.storeLink !== 'figma' &&
          !DEMO_COMPLEMENTARY_PRODUCTS.includes(product),
      ).map((product) => product.name),
    ).toEqual([
      'Lápis Labial',
      'Contorno',
      'Primer',
      'Máscara de Cílios',
      'Pó Compacto',
      'Bruma Facial',
      'Batom',
      'Gel Perfumado',
    ]);
  });

  it('corrects what earlier versions wrote against Figma, keeping ids', async () => {
    await run();
    const bySlug = (slug: string) =>
      prisma.category.findUniqueOrThrow({ where: { slug } });
    const byName = (name: string) =>
      prisma.store.findFirstOrThrow({ where: { name } });
    const nuts = await prisma.product.findFirstOrThrow({
      where: { name: 'Nozes' },
    });
    const croc = await byName('The Croc Brew');
    const whiskers = await byName('Whiskers');
    await prisma.store.update({
      where: { id: croc.id },
      data: { name: 'The Cro Brew' },
    });
    await prisma.store.update({
      where: { id: whiskers.id },
      data: { categoryId: (await bySlug('moda')).id },
    });
    await prisma.product.update({
      where: { id: nuts.id },
      data: { storeId: croc.id, price: '30.50' },
    });
    // Not a value this seed ever wrote: it stays.
    const roots = await byName('Roots');
    await prisma.store.update({
      where: { id: roots.id },
      data: { categoryId: (await bySlug('farmacia')).id },
    });

    await expect(run()).resolves.toMatchObject({
      corrected: 3,
      productsCreated: 0,
    });

    expect((await byName('The Croc Brew')).id).toBe(croc.id);
    expect((await byName('Whiskers')).categoryId).toBe(
      (await bySlug('mercado')).id,
    );
    expect((await byName('Roots')).categoryId).toBe(
      (await bySlug('farmacia')).id,
    );
    const moved = await prisma.product.findUniqueOrThrow({
      where: { id: nuts.id },
    });
    expect([moved.storeId, moved.price.toFixed(2)]).toEqual([
      (await byName('d’carts & baskets')).id,
      '30.50',
    ]);
    await expect(run()).resolves.toMatchObject({ corrected: 0 });
  });

  it('creates accounts that can sign in, without storing the password', async () => {
    await run();

    await http()
      .post('/auth/login')
      .send({ email: 'demo.electree@example.com', password: PASSWORD })
      .expect(200);
    for (const user of await prisma.user.findMany()) {
      expect(user.passwordHash).not.toContain(PASSWORD);
    }
  });

  it('creates nothing and changes nothing when run again', async () => {
    await run();
    await prisma.store.updateMany({
      where: { name: 'CJR' },
      data: { description: 'edited by hand' },
    });
    await prisma.product.updateMany({
      where: { name: 'Smart TV Philips' },
      data: { price: '1.00', stock: 0 },
    });
    const before = await snapshot();

    const second = await seedDemo(prisma, {
      password: 'outra-senha-local',
      publicApiUrl: API_URL,
    });

    expect(second).toMatchObject({
      subcategoriesCreated: 0,
      usersCreated: 0,
      productsCreated: 0,
      corrected: 0,
      logosWritten: 0,
      imagesWritten: 0,
    });
    expect(second.stores.every((store) => !store.created)).toBe(true);
    expect(await snapshot()).toEqual(before);
  });

  it('brings every root category to at least five products', async () => {
    await run();

    const roots = await prisma.category.findMany({
      where: { parentCategoryId: null },
      include: { subcategories: true },
    });
    const counts: Record<string, number> = {};
    for (const root of roots) {
      const ids = [root.id, ...root.subcategories.map((item) => item.id)];
      counts[root.slug] = await prisma.product.count({
        where: { categoryId: { in: ids } },
      });
    }
    expect(counts).toEqual({
      mercado: 10,
      farmacia: 5,
      beleza: 13,
      moda: 5,
      eletronicos: 13,
      jogos: 5,
      brinquedos: 5,
      casa: 5,
    });
    // Nothing was added to the categories that already had five.
    expect(
      new Set(DEMO_COMPLEMENTARY_PRODUCTS.map((item) => item.categorySlug)),
    ).toEqual(new Set(['moda', 'casa', 'farmacia', 'jogos', 'brinquedos']));
    expect(DEMO_COMPLEMENTARY_PRODUCTS).toHaveLength(25);
  });

  it('gives every store a logo and every product one image that the API serves', async () => {
    const summary = await run();
    expect(summary).toMatchObject({
      logosWritten: DEMO_STORES.length,
      imagesWritten: DEMO_PRODUCTS.length,
    });

    const stores = await prisma.store.findMany({ include: { owner: true } });
    for (const store of stores) {
      const key = store.owner.username.replace('demo.', '');
      expect(store.logoUrl).toBe(`${API_URL}/demo-assets/lojas/${key}.png`);
    }
    const products = await prisma.product.findMany({
      include: { images: true },
    });
    for (const product of products) {
      expect([product.name, product.images.length]).toEqual([product.name, 1]);
      expect(product.images[0].sortOrder).toBe(0);
    }
    const urls = [
      ...stores.map((store) => store.logoUrl!),
      ...products.map((product) => product.images[0].imageUrl),
    ];
    for (const url of urls) {
      const response = await http().get(new URL(url).pathname).expect(200);
      expect(response.headers['content-type']).toMatch(/^image\//);
    }
    // No two records share a file, and no file is left without use.
    expect(new Set(urls).size).toBe(urls.length);
    const files = ['lojas', 'produtos'].flatMap((folder) =>
      readdirSync(join(DEMO_ASSETS_DIR, folder)),
    );
    expect(files).toHaveLength(urls.length);
    // The listing the frontend uses carries the image.
    const listed = await http().get('/products?limit=100').expect(200);
    for (const item of listed.body as { imageUrl: string | null }[]) {
      expect(item.imageUrl).toContain('/demo-assets/produtos/');
    }
  });

  it('follows a new API address and keeps images chosen by someone', async () => {
    await run();
    const store = await prisma.store.findFirstOrThrow({
      where: { name: 'CJR' },
    });
    await prisma.store.update({
      where: { id: store.id },
      data: { logoUrl: 'https://exemplo.com/minha-logo.png' },
    });
    const banana = await prisma.product.findFirstOrThrow({
      where: { name: 'Banana' },
      include: { images: true },
    });
    await prisma.productImage.update({
      where: { id: banana.images[0].id },
      data: { imageUrl: 'https://exemplo.com/minha-banana.jpg' },
    });
    const ids = async () =>
      (await prisma.productImage.findMany({ orderBy: { id: 'asc' } })).map(
        (image) => image.id,
      );
    const before = await ids();

    await expect(run('https://api.exemplo.com/loja')).resolves.toMatchObject({
      logosWritten: DEMO_STORES.length - 1,
      imagesWritten: DEMO_PRODUCTS.length - 1,
    });

    expect(await ids()).toEqual(before);
    const images = await prisma.productImage.findMany();
    expect(
      images.filter((image) =>
        image.imageUrl.startsWith('https://api.exemplo.com/loja/demo-assets/'),
      ),
    ).toHaveLength(DEMO_PRODUCTS.length - 1);
    await expect(
      prisma.store.findUniqueOrThrow({ where: { id: store.id } }),
    ).resolves.toMatchObject({
      logoUrl: 'https://exemplo.com/minha-logo.png',
    });
    await expect(
      prisma.productImage.findUniqueOrThrow({
        where: { id: banana.images[0].id },
      }),
    ).resolves.toMatchObject({
      imageUrl: 'https://exemplo.com/minha-banana.jpg',
    });
  });

  it('does not duplicate when two runs happen at the same time', async () => {
    await Promise.all([run(), run()]);

    expect(await prisma.category.count()).toBe(13);
    expect(await prisma.user.count()).toBe(19);
    expect(await prisma.store.count()).toBe(19);
    expect(await prisma.product.count()).toBe(EXPECTED_PRODUCTS.length);
  });

  it('keeps the data that already exists', async () => {
    const user = await prisma.user.create({
      data: {
        name: 'Pessoa',
        username: 'pessoa',
        email: 'pessoa@example.com',
        passwordHash: 'x',
      },
    });
    const category = await prisma.category.findUniqueOrThrow({
      where: { slug: 'eletronicos' },
    });
    const store = await prisma.store.create({
      data: { userId: user.id, categoryId: category.id, name: 'CJR' },
    });

    await run();

    expect(await prisma.store.findUnique({ where: { id: store.id } })).toEqual(
      store,
    );
    expect(await prisma.store.count()).toBe(20);
  });

  it.each([
    { username: 'demo.cjr', email: 'real@example.com' },
    { username: 'real', email: 'demo.cjr@example.com' },
  ])(
    'writes nothing when an account matches only partly ($username)',
    async (account) => {
      await prisma.user.create({
        data: { name: 'Real', passwordHash: 'x', ...account },
      });
      const before = await snapshot();

      await expect(run()).rejects.toThrow('but not both');

      expect(await snapshot()).toEqual(before);
    },
  );

  it('writes nothing when a subcategory slug belongs elsewhere', async () => {
    await prisma.category.create({ data: { name: 'Outros', slug: 'outros' } });
    const before = await snapshot();

    await expect(run()).rejects.toThrow('already exists outside');

    expect(await snapshot()).toEqual(before);
  });

  it('leaves stores and products fully manageable through the API', async () => {
    await run();
    const signIn = async (email: string) => {
      const response = await http()
        .post('/auth/login')
        .send({ email, password: PASSWORD })
        .expect(200);
      const { accessToken } = response.body as { accessToken: string };
      return { Authorization: `Bearer ${accessToken}` };
    };
    const owner = await signIn('demo.repiit@example.com');
    const otherOwner = await signIn('demo.electree@example.com');
    const category = await prisma.category.findUniqueOrThrow({
      where: { slug: 'eletronicos' },
    });
    const seededStore = await prisma.store.findFirstOrThrow({
      where: { name: 'Repiit' },
    });
    const seededProduct = await prisma.product.findFirstOrThrow({
      where: { name: 'Computador Lenovo' },
    });

    // A new store and a new product, from creation to deletion.
    const store = await http()
      .post('/stores')
      .set(owner)
      .send({ categoryId: category.id, name: 'Loja nova' })
      .expect(201);
    const storeId = (store.body as { id: number }).id;
    await http()
      .patch(`/stores/${storeId}`)
      .set(owner)
      .send({ name: 'Loja editada' })
      .expect(200);
    const product = await http()
      .post('/products')
      .set(owner)
      .send({
        storeId,
        categoryId: category.id,
        name: 'Produto novo',
        price: 10.5,
        stock: 3,
      })
      .expect(201);
    const productId = (product.body as { id: number }).id;
    const edited = await http()
      .patch(`/products/${productId}`)
      .set(owner)
      .send({ price: 12.75, stock: 0 })
      .expect(200);
    expect(edited.body).toMatchObject({ price: 12.75, stock: 0 });
    await http().delete(`/products/${productId}`).set(owner).expect(204);
    await http().get(`/products/${productId}`).expect(404);
    const last = await http()
      .post('/products')
      .set(owner)
      .send({
        storeId,
        categoryId: category.id,
        name: 'Outro produto',
        price: 1,
        stock: 1,
      })
      .expect(201);
    await http().delete(`/stores/${storeId}`).set(owner).expect(204);
    await http().get(`/stores/${storeId}`).expect(404);
    await http()
      .get(`/products/${(last.body as { id: number }).id}`)
      .expect(404); // its product went with it

    // Only the owner changes a seeded record.
    await http()
      .patch(`/stores/${seededStore.id}`)
      .set(otherOwner)
      .send({ name: 'Invasão' })
      .expect(403);
    await http()
      .delete(`/products/${seededProduct.id}`)
      .set(otherOwner)
      .expect(403);

    // Seeded records are edited and deleted like any other.
    await http()
      .patch(`/stores/${seededStore.id}`)
      .set(owner)
      .send({ description: 'Editada pela API' })
      .expect(200);
    await http()
      .patch(`/products/${seededProduct.id}`)
      .set(owner)
      .send({ price: 3500, stock: 2 })
      .expect(200);
    const television = await prisma.product.findFirstOrThrow({
      where: { name: 'Smart TV Philips' },
    });
    await http().delete(`/products/${television.id}`).set(owner).expect(204);
    // A store that sells nothing in the demo, so no product goes with it.
    const empty = await prisma.store.findFirstOrThrow({
      where: { name: 'Whiskers' },
    });
    const emptyOwner = await signIn('demo.whiskers@example.com');
    await http().delete(`/stores/${empty.id}`).set(emptyOwner).expect(204);

    // A new run recreates what was deleted and keeps what was edited.
    await expect(run()).resolves.toMatchObject({
      usersCreated: 0,
      productsCreated: 1,
    });
    expect(await prisma.store.count()).toBe(19);
    expect(await prisma.product.count()).toBe(EXPECTED_PRODUCTS.length);
    await expect(
      prisma.store.findUniqueOrThrow({ where: { id: seededStore.id } }),
    ).resolves.toMatchObject({ description: 'Editada pela API' });
    const kept = await prisma.product.findUniqueOrThrow({
      where: { id: seededProduct.id },
    });
    expect([kept.price.toNumber(), kept.stock]).toEqual([3500, 2]);
  });

  it('is run by "prisma db seed" only when asked, never in production', async () => {
    // load-test-env.ts already guaranteed DATABASE_URL points to a _test database.
    const seed = (env: Record<string, string>) =>
      execSync('npx prisma db seed', {
        env: { ...process.env, ...env },
        encoding: 'utf8',
        stdio: 'pipe',
      });
    await resetDatabase(prisma);
    const demo = { SEED_DEMO: 'true', SEED_DEMO_PASSWORD: PASSWORD };

    expect(() => seed({ ...demo, NODE_ENV: 'production' })).toThrow();
    expect(await prisma.category.count()).toBe(0);

    seed({ SEED_DEMO: 'false' });
    expect(await prisma.category.count()).toBe(8);
    expect(await prisma.user.count()).toBe(0);

    const output = seed(demo);
    expect(output).not.toContain(PASSWORD);
    expect(await prisma.store.count()).toBe(19);
    expect(await prisma.product.count()).toBe(EXPECTED_PRODUCTS.length);

    expect(seed(demo)).toContain('0 subcategories, 0 accounts and 0 products');
    expect(await prisma.product.count()).toBe(EXPECTED_PRODUCTS.length);
  }, 120000);
});
