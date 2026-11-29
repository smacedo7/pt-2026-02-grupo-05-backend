// Demonstration data only; none of it is a product requirement.
// Source: the team's Figma file ("Categoria Específica" frames, store list and
// product cards). Each block below says what was read there and what was chosen.

// The Figma frame is titled "tecnologia"; the official root for it is this one.
export const DEMO_PARENT_CATEGORY_SLUG = 'eletronicos';

// The logo of each store is the file below, inside demo-assets/.
export const demoStoreLogo = (key: string) => `lojas/${key}.png`;

export type DemoStore = {
  key: string;
  name: string;
  categorySlug: string;
  previousName?: string;
  previousCategorySlug?: string;
};

// The filter buttons of the frame.
export const DEMO_SUBCATEGORIES = [
  { name: 'Celulares', slug: 'celulares' },
  { name: 'Notebooks', slug: 'notebooks' },
  { name: 'TVs', slug: 'tvs' },
  { name: 'Acessórios', slug: 'acessorios' },
  { name: 'Outros', slug: 'outros' },
] as const;

// Stores of the Figma file, each with its category. The name identifies the store
// on later runs. "key" builds the owner account: demo.<key>@example.com.
// "previousName" and "previousCategorySlug" are what earlier versions of this
// seed wrote against the Figma: a demo store still holding them is corrected.
// Bersay and Hobby are not in the store list; they appear as badges on product
// cards. Hobby ("game lovers") also stands for the Jogos category.
export const DEMO_STORES: readonly DemoStore[] = [
  { key: 'cjr', name: 'CJR', categorySlug: 'mercado' },
  { key: 'maumar', name: 'Maumar', categorySlug: 'mercado' },
  { key: 'mini-reno', name: 'Mini Reno', categorySlug: 'casa' },
  { key: 'rare-beauty', name: 'Rare Beauty', categorySlug: 'beleza' },
  {
    key: 'the-cro-brew',
    name: 'The Croc Brew',
    previousName: 'The Cro Brew',
    categorySlug: 'mercado',
  },
  { key: 'amoca', name: 'Amoca', categorySlug: 'moda' },
  { key: 'creamy-skincare', name: 'Creamy Skincare', categorySlug: 'beleza' },
  { key: 'sneakerstore', name: 'SneakerStore', categorySlug: 'moda' },
  { key: 'dcarts-baskets', name: 'd’carts & baskets', categorySlug: 'mercado' },
  { key: 'repiit', name: 'Repiit', categorySlug: 'eletronicos' },
  { key: 'fluffy-house', name: 'Fluffy House', categorySlug: 'casa' },
  { key: 'melina-couture', name: 'Melina Couture', categorySlug: 'moda' },
  { key: 'electree', name: 'Electree', categorySlug: 'eletronicos' },
  { key: 'roots', name: 'Roots', categorySlug: 'beleza' },
  {
    key: 'whiskers',
    name: 'Whiskers',
    categorySlug: 'mercado',
    previousCategorySlug: 'moda',
  },
  { key: 'bersay', name: 'Bersay', categorySlug: 'eletronicos' },
  { key: 'hobby', name: 'Hobby', categorySlug: 'jogos' },
];

// Names, prices and availability come from the legible product list taken from
// Figma. A product is only seeded when it has a price and availability there.
//
// "storeLink" says where the link between product and store comes from:
// - "figma": the store badge was read on the product card in Figma.
// - "associacao-de-demonstracao" (associação de demonstração): no card shows a
//   store, so one of the same category was chosen for the demo. It is NOT
//   information confirmed by Figma.
//
// "previousStoreKey" is the store an earlier version of this seed used against
// the Figma: a demo product still there is moved, keeping its id.
//
// The subcategories of the Repiit products are inferred from the kind of product.
// The others stay directly in the root category: none was identified for them.
//
// Stock rule of the demonstration: the frame shows only "available" or
// "unavailable", not quantities.
const AVAILABLE = 10;
const UNAVAILABLE = 0;

type DemoProduct = {
  storeKey: string;
  previousStoreKey?: string;
  storeLink: 'figma' | 'associacao-de-demonstracao';
  categorySlug: string;
  name: string;
  // File inside demo-assets/ (see CREDITOS.md there).
  image: string;
  price: string;
  stock: number;
  description?: string;
};

export const DEMO_PRODUCTS: readonly DemoProduct[] = [
  {
    storeKey: 'repiit',
    storeLink: 'figma',
    categorySlug: 'notebooks',
    name: 'Computador Lenovo',
    image: 'produtos/computador-lenovo.jpg',
    price: '3899.99',
    stock: AVAILABLE,
  },
  {
    storeKey: 'repiit',
    storeLink: 'figma',
    categorySlug: 'notebooks',
    name: 'Computador Samsung',
    image: 'produtos/computador-samsung.jpg',
    price: '8549.99',
    stock: UNAVAILABLE,
  },
  {
    storeKey: 'repiit',
    storeLink: 'figma',
    categorySlug: 'tvs',
    name: 'Smart TV Philips',
    image: 'produtos/smart-tv-philips.jpg',
    price: '1229.00',
    stock: AVAILABLE,
  },

  // Eletrônicos.
  {
    storeKey: 'bersay',
    previousStoreKey: 'electree',
    storeLink: 'figma',
    categorySlug: 'eletronicos',
    name: 'iPhone 15',
    image: 'produtos/iphone-15.jpg',
    price: '4769.10',
    stock: AVAILABLE,
  },
  {
    storeKey: 'hobby',
    previousStoreKey: 'electree',
    storeLink: 'figma',
    categorySlug: 'eletronicos',
    name: 'Xbox Series X',
    image: 'produtos/xbox-series-x.jpg',
    price: '3599.99',
    stock: AVAILABLE,
  },
  {
    storeKey: 'repiit',
    previousStoreKey: 'electree',
    storeLink: 'figma',
    categorySlug: 'eletronicos',
    name: 'Macbook Air',
    image: 'produtos/macbook-air.jpg',
    price: '15899.99',
    stock: AVAILABLE,
  },
  {
    storeKey: 'bersay',
    previousStoreKey: 'electree',
    storeLink: 'figma',
    categorySlug: 'eletronicos',
    name: 'iPhone 16',
    image: 'produtos/iphone-16.jpg',
    price: '4598.99',
    stock: UNAVAILABLE,
  },
  {
    storeKey: 'bersay',
    previousStoreKey: 'electree',
    storeLink: 'figma',
    categorySlug: 'eletronicos',
    name: 'S25 Ultra',
    image: 'produtos/s25-ultra.jpg',
    price: '5769.10',
    stock: AVAILABLE,
  },
  {
    storeKey: 'bersay',
    previousStoreKey: 'electree',
    storeLink: 'figma',
    categorySlug: 'eletronicos',
    name: 'iPad',
    image: 'produtos/ipad.jpg',
    price: '7859.00',
    stock: AVAILABLE,
  },
  {
    storeKey: 'hobby',
    previousStoreKey: 'electree',
    storeLink: 'figma',
    categorySlug: 'eletronicos',
    name: 'Headset Gamer',
    image: 'produtos/headset-gamer.jpg',
    price: '899.99',
    stock: UNAVAILABLE,
  },
  {
    storeKey: 'hobby',
    previousStoreKey: 'electree',
    storeLink: 'figma',
    categorySlug: 'eletronicos',
    name: 'Nintendo Switch 2',
    image: 'produtos/nintendo-switch-2.jpg',
    price: '4799.99',
    stock: UNAVAILABLE,
  },
  {
    storeKey: 'repiit',
    previousStoreKey: 'electree',
    storeLink: 'figma',
    categorySlug: 'eletronicos',
    name: 'JBL',
    image: 'produtos/jbl.jpg',
    price: '1399.00',
    stock: AVAILABLE,
  },
  {
    storeKey: 'hobby',
    previousStoreKey: 'electree',
    storeLink: 'figma',
    categorySlug: 'eletronicos',
    name: 'Xbox Series S',
    image: 'produtos/xbox-series-s.jpg',
    price: '1499.99',
    stock: AVAILABLE,
  },

  // Beleza.
  {
    storeKey: 'rare-beauty',
    storeLink: 'associacao-de-demonstracao',
    categorySlug: 'beleza',
    name: 'Lápis Labial',
    image: 'produtos/lapis-labial.jpg',
    price: '139.90',
    stock: AVAILABLE,
  },
  {
    storeKey: 'creamy-skincare',
    storeLink: 'associacao-de-demonstracao',
    categorySlug: 'beleza',
    name: 'Contorno',
    image: 'produtos/contorno.jpg',
    price: '289.90',
    stock: AVAILABLE,
  },
  {
    storeKey: 'rare-beauty',
    previousStoreKey: 'roots',
    storeLink: 'figma',
    categorySlug: 'beleza',
    name: 'Iluminador',
    image: 'produtos/iluminador.jpg',
    price: '249.90',
    stock: AVAILABLE,
  },
  {
    storeKey: 'rare-beauty',
    storeLink: 'associacao-de-demonstracao',
    categorySlug: 'beleza',
    name: 'Primer',
    image: 'produtos/primer.jpg',
    price: '139.00',
    stock: AVAILABLE,
  },
  {
    storeKey: 'creamy-skincare',
    storeLink: 'associacao-de-demonstracao',
    categorySlug: 'beleza',
    name: 'Máscara de Cílios',
    image: 'produtos/mascara-de-cilios.jpg',
    price: '109.99',
    stock: AVAILABLE,
  },
  {
    storeKey: 'rare-beauty',
    previousStoreKey: 'roots',
    storeLink: 'figma',
    categorySlug: 'beleza',
    name: 'Mini Blush',
    image: 'produtos/mini-blush.jpg',
    price: '99.99',
    stock: UNAVAILABLE,
  },
  {
    storeKey: 'creamy-skincare',
    storeLink: 'associacao-de-demonstracao',
    categorySlug: 'beleza',
    name: 'Pó Compacto',
    image: 'produtos/po-compacto.jpg',
    price: '119.50',
    stock: AVAILABLE,
  },
  {
    storeKey: 'rare-beauty',
    storeLink: 'figma',
    categorySlug: 'beleza',
    name: 'Perfume Rare',
    image: 'produtos/perfume-rare.jpg',
    price: '599.90',
    stock: AVAILABLE,
  },
  {
    storeKey: 'rare-beauty',
    previousStoreKey: 'roots',
    storeLink: 'figma',
    categorySlug: 'beleza',
    name: 'Bronzer',
    image: 'produtos/bronzer.jpg',
    price: '254.99',
    stock: AVAILABLE,
  },
  {
    storeKey: 'rare-beauty',
    storeLink: 'associacao-de-demonstracao',
    categorySlug: 'beleza',
    name: 'Bruma Facial',
    image: 'produtos/bruma-facial.jpg',
    price: '149.00',
    stock: UNAVAILABLE,
  },
  {
    storeKey: 'creamy-skincare',
    storeLink: 'associacao-de-demonstracao',
    categorySlug: 'beleza',
    name: 'Batom',
    image: 'produtos/batom.jpg',
    price: '179.00',
    stock: AVAILABLE,
  },
  {
    storeKey: 'rare-beauty',
    previousStoreKey: 'roots',
    storeLink: 'figma',
    categorySlug: 'beleza',
    name: 'Blush',
    image: 'produtos/blush.jpg',
    price: '199.99',
    stock: UNAVAILABLE,
  },
  {
    storeKey: 'rare-beauty',
    storeLink: 'associacao-de-demonstracao',
    categorySlug: 'beleza',
    name: 'Gel Perfumado',
    image: 'produtos/gel-perfumado.jpg',
    price: '179.99',
    stock: AVAILABLE,
  },

  // Mercado.
  {
    storeKey: 'cjr',
    storeLink: 'figma',
    categorySlug: 'mercado',
    name: 'Brownie Meio Amargo',
    image: 'produtos/brownie-meio-amargo.jpg',
    price: '4.70',
    stock: AVAILABLE,
  },
  {
    storeKey: 'cjr',
    previousStoreKey: 'maumar',
    storeLink: 'figma',
    categorySlug: 'mercado',
    name: 'Brownie Tradicional',
    image: 'produtos/brownie-tradicional.jpg',
    price: '3.80',
    stock: UNAVAILABLE,
  },
  {
    storeKey: 'dcarts-baskets',
    previousStoreKey: 'the-cro-brew',
    storeLink: 'figma',
    categorySlug: 'mercado',
    name: 'Nozes',
    image: 'produtos/nozes.jpg',
    description: 'Preço por kg.',
    price: '29.99',
    stock: AVAILABLE,
  },
  {
    storeKey: 'maumar',
    previousStoreKey: 'dcarts-baskets',
    storeLink: 'figma',
    categorySlug: 'mercado',
    name: 'Banana',
    image: 'produtos/banana.jpg',
    description: 'Preço por kg.',
    price: '3.99',
    stock: AVAILABLE,
  },
  {
    storeKey: 'maumar',
    previousStoreKey: 'cjr',
    storeLink: 'figma',
    categorySlug: 'mercado',
    name: 'Limão Siciliano',
    image: 'produtos/limao-siciliano.jpg',
    description: 'Preço por kg.',
    price: '17.99',
    stock: UNAVAILABLE,
  },
  {
    storeKey: 'dcarts-baskets',
    previousStoreKey: 'maumar',
    storeLink: 'figma',
    categorySlug: 'mercado',
    name: 'Leite',
    image: 'produtos/leite.jpg',
    price: '4.99',
    stock: AVAILABLE,
  },
  {
    storeKey: 'dcarts-baskets',
    previousStoreKey: 'the-cro-brew',
    storeLink: 'figma',
    categorySlug: 'mercado',
    name: 'Manteiga',
    image: 'produtos/manteiga.jpg',
    price: '23.99',
    stock: AVAILABLE,
  },
  {
    storeKey: 'dcarts-baskets',
    storeLink: 'figma',
    categorySlug: 'mercado',
    name: 'Leite Condensado',
    image: 'produtos/leite-condensado.jpg',
    price: '7.99',
    stock: AVAILABLE,
  },
  {
    storeKey: 'dcarts-baskets',
    previousStoreKey: 'cjr',
    storeLink: 'figma',
    categorySlug: 'mercado',
    name: 'Coca-Cola',
    image: 'produtos/coca-cola.jpg',
    price: '3.99',
    stock: AVAILABLE,
  },
  {
    storeKey: 'dcarts-baskets',
    previousStoreKey: 'maumar',
    storeLink: 'figma',
    categorySlug: 'mercado',
    name: 'Farinha de Trigo',
    image: 'produtos/farinha-de-trigo.jpg',
    price: '6.99',
    stock: AVAILABLE,
  },
];
