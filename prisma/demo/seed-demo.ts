import { Prisma, PrismaClient } from '@prisma/client';
import { DEFAULT_PORT } from '../../src/app.setup';
import { demoAssetUrl, publicApiUrl } from '../../src/demo-assets/demo-assets';
import {
  PASSWORD_MAX_BYTES,
  PasswordService,
} from '../../src/password/password.service';
import {
  DEMO_PARENT_CATEGORY_SLUG,
  DEMO_PRODUCTS,
  DEMO_STORES,
  DEMO_SUBCATEGORIES,
  DemoStore,
  demoStoreLogo,
} from './data';

// Same minimum as the registration route.
const PASSWORD_MIN_LENGTH = 8;
const LOCAL_HOSTS = ['localhost', '127.0.0.1', '[::1]'];

export type DemoOptions = {
  password: string;
  // Base of the image URLs: see publicApiUrl.
  publicApiUrl: string;
};

export type DemoSummary = {
  subcategoriesCreated: number;
  usersCreated: number;
  stores: { id: number; name: string; created: boolean }[];
  productsCreated: number;
  // Records of earlier versions brought in line with the Figma.
  corrected: number;
  // Image URLs written: new ones and ones moved to another API address.
  logosWritten: number;
  imagesWritten: number;
};

type Tx = Prisma.TransactionClient;

// Returns null when the demonstration data was not asked for. Throws, before
// anything is written, when it was asked for in an unsafe or incomplete setup.
export function readDemoOptions(
  env: Record<string, string | undefined>,
): DemoOptions | null {
  if (env.SEED_DEMO !== 'true') {
    return null;
  }
  if (env.NODE_ENV === 'production') {
    throw new Error('SEED_DEMO is refused when NODE_ENV is "production"');
  }
  assertLocalDatabase(env.DATABASE_URL);

  const password = env.SEED_DEMO_PASSWORD ?? '';
  if (
    Array.from(password).length < PASSWORD_MIN_LENGTH ||
    Buffer.byteLength(password, 'utf8') > PASSWORD_MAX_BYTES
  ) {
    // The value itself is never printed.
    throw new Error(
      `SEED_DEMO needs SEED_DEMO_PASSWORD with at least ${PASSWORD_MIN_LENGTH} characters and at most ${PASSWORD_MAX_BYTES} bytes`,
    );
  }
  return { password, publicApiUrl: publicApiUrl(env, DEFAULT_PORT) };
}

// Demonstration accounts must never reach a shared database. A tunnel that
// exposes a remote server on localhost is not detected by this check.
function assertLocalDatabase(databaseUrl: string | undefined): void {
  let url: URL;
  try {
    url = new URL(databaseUrl ?? '');
  } catch {
    throw new Error('SEED_DEMO needs a valid DATABASE_URL');
  }
  // "?host=" overrides the host of the URL; a path there is a local socket.
  const override = url.searchParams.get('host');
  const local =
    LOCAL_HOSTS.includes(url.hostname) &&
    (override === null ||
      override.startsWith('/') ||
      LOCAL_HOSTS.includes(override));
  if (!local) {
    throw new Error('SEED_DEMO only runs against a database on localhost');
  }
}

// Creates what is missing and never deletes. The only updates are on demo
// records: values an earlier version wrote against the Figma, an empty logo, and
// URLs of demo files when the API address changes. Everything runs in one
// transaction: on any conflict, no demonstration data is written. The official
// categories must already exist.
export async function seedDemo(
  prisma: PrismaClient,
  { password, publicApiUrl: baseUrl }: DemoOptions,
): Promise<DemoSummary> {
  const passwordHash = await new PasswordService().hash(password);

  return prisma.$transaction(
    async (tx) => {
      // One demo run at a time: stores and products have no unique key in the
      // database.
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('demo-seed'))`;

      const parent = await tx.category.findUnique({
        where: { slug: DEMO_PARENT_CATEGORY_SLUG },
        select: { id: true },
      });
      if (!parent) {
        throw new Error(
          `category "${DEMO_PARENT_CATEGORY_SLUG}" not found; seed the official categories first`,
        );
      }

      const subcategoriesCreated = await seedSubcategories(tx, parent.id);

      let usersCreated = 0;
      let corrected = 0;
      let logosWritten = 0;
      const stores: DemoSummary['stores'] = [];
      const storeIds = new Map<string, number>();
      for (const demo of DEMO_STORES) {
        const owner = await findOrCreateOwner(
          tx,
          demo.key,
          demo.name,
          passwordHash,
        );
        if (owner.created) usersCreated += 1;

        const store = await findOrCreateStore(tx, owner.id, demo);
        corrected += store.corrected;
        const logo = demoStoreLogo(demo.key);
        if (await writeLogo(tx, store.id, logo, baseUrl)) logosWritten += 1;
        stores.push({ id: store.id, name: demo.name, created: store.created });
        storeIds.set(demo.key, store.id);
      }

      const products = await seedProducts(tx, storeIds);
      corrected += products.moved;
      const productsCreated = products.created;
      const imagesWritten = await seedImages(tx, storeIds, baseUrl);

      return {
        subcategoriesCreated,
        usersCreated,
        stores,
        productsCreated,
        corrected,
        logosWritten,
        imagesWritten,
      };
    },
    { maxWait: 30_000, timeout: 60_000 },
  );
}

async function seedSubcategories(tx: Tx, parentId: number): Promise<number> {
  let created = 0;
  for (const { name, slug } of DEMO_SUBCATEGORIES) {
    const existing = await tx.category.findUnique({
      where: { slug },
      select: { parentCategoryId: true },
    });
    if (!existing) {
      await tx.category.create({
        data: { name, slug, parentCategoryId: parentId },
      });
      created += 1;
    } else if (existing.parentCategoryId !== parentId) {
      throw new Error(
        `category "${slug}" already exists outside "${DEMO_PARENT_CATEGORY_SLUG}"; nothing of the demo was written`,
      );
    }
  }
  return created;
}

// A store is recognized by its owner and name. "corrected" counts the old values
// (name, category) replaced in it.
async function findOrCreateStore(
  tx: Tx,
  userId: number,
  demo: DemoStore,
): Promise<{ id: number; created: boolean; corrected: number }> {
  const find = (name: string) =>
    tx.store.findFirst({
      where: { userId, name },
      orderBy: { id: 'asc' },
      select: { id: true, name: true, category: { select: { slug: true } } },
    });
  const categoryId = async (slug: string) =>
    (
      await tx.category.findUniqueOrThrow({
        where: { slug },
        select: { id: true },
      })
    ).id;

  const existing =
    (await find(demo.name)) ??
    (demo.previousName ? await find(demo.previousName) : null);
  if (!existing) {
    const store = await tx.store.create({
      data: {
        userId,
        categoryId: await categoryId(demo.categorySlug),
        name: demo.name,
      },
      select: { id: true },
    });
    return { id: store.id, created: true, corrected: 0 };
  }

  const data: Prisma.StoreUncheckedUpdateInput = {};
  if (existing.name !== demo.name) data.name = demo.name;
  if (existing.category.slug === demo.previousCategorySlug) {
    data.categoryId = await categoryId(demo.categorySlug);
  }
  const corrected = Object.keys(data).length;
  if (corrected > 0) {
    await tx.store.update({ where: { id: existing.id }, data });
  }
  return { id: existing.id, created: false, corrected };
}

// A product is recognized by its store and name; an existing one keeps its data.
// One still in the store an earlier version used is moved to the right one.
async function seedProducts(
  tx: Tx,
  storeIds: Map<string, number>,
): Promise<{ created: number; moved: number }> {
  let created = 0;
  let moved = 0;
  for (const product of DEMO_PRODUCTS) {
    const storeId = storeIds.get(product.storeKey)!;
    const find = (store: number) =>
      tx.product.findFirst({
        where: { storeId: store, name: product.name },
        orderBy: { id: 'asc' },
        select: { id: true },
      });
    if (await find(storeId)) continue;

    if (product.previousStoreKey) {
      const old = await find(storeIds.get(product.previousStoreKey)!);
      if (old) {
        await tx.product.update({ where: { id: old.id }, data: { storeId } });
        moved += 1;
        continue;
      }
    }

    const category = await tx.category.findUniqueOrThrow({
      where: { slug: product.categorySlug },
      select: { id: true },
    });
    await tx.product.create({
      data: {
        storeId,
        categoryId: category.id,
        name: product.name,
        description: product.description ?? null,
        price: product.price,
        stock: product.stock,
      },
    });
    created += 1;
  }
  return { created, moved };
}

// Whether a stored URL points to this demo file, on whatever API address.
function isDemoFile(url: string, file: string): boolean {
  return url.endsWith(demoAssetUrl('', file));
}

// Fills an empty logo and follows a change of API address. A logo chosen by
// someone else is left as is.
async function writeLogo(
  tx: Tx,
  storeId: number,
  file: string,
  baseUrl: string,
): Promise<boolean> {
  const url = demoAssetUrl(baseUrl, file);
  const { logoUrl } = await tx.store.findUniqueOrThrow({
    where: { id: storeId },
    select: { logoUrl: true },
  });
  if (logoUrl === url || (logoUrl && !isDemoFile(logoUrl, file))) return false;
  await tx.store.update({ where: { id: storeId }, data: { logoUrl: url } });
  return true;
}

// Gives each demo product without any image its demo image, and follows a change
// of API address. Products with images of their own are left as they are.
async function seedImages(
  tx: Tx,
  storeIds: Map<string, number>,
  baseUrl: string,
): Promise<number> {
  let written = 0;
  for (const { storeKey, name, image } of DEMO_PRODUCTS) {
    const product = await tx.product.findFirst({
      where: { storeId: storeIds.get(storeKey)!, name },
      orderBy: { id: 'asc' },
      select: { id: true, images: { select: { id: true, imageUrl: true } } },
    });
    if (!product) continue;
    const url = demoAssetUrl(baseUrl, image);
    if (product.images.length === 0) {
      await tx.productImage.create({
        data: { productId: product.id, imageUrl: url, sortOrder: 0 },
      });
      written += 1;
      continue;
    }
    for (const current of product.images) {
      if (current.imageUrl === url || !isDemoFile(current.imageUrl, image)) {
        continue;
      }
      await tx.productImage.update({
        where: { id: current.id },
        data: { imageUrl: url },
      });
      written += 1;
    }
  }
  return written;
}

// An account is reused only when both its e-mail and username match. A partial
// match belongs to someone else: demo data is never attached to it.
async function findOrCreateOwner(
  tx: Tx,
  key: string,
  storeName: string,
  passwordHash: string,
): Promise<{ id: number; created: boolean }> {
  const username = `demo.${key}`;
  const email = `${username}@example.com`;
  const matches = await tx.user.findMany({
    where: { OR: [{ email }, { username }] },
    select: { id: true, email: true, username: true },
  });

  if (matches.length === 0) {
    const user = await tx.user.create({
      data: { name: `Demo ${storeName}`, username, email, passwordHash },
      select: { id: true },
    });
    return { id: user.id, created: true };
  }
  const [match] = matches;
  if (
    matches.length === 1 &&
    match.email === email &&
    match.username === username
  ) {
    return { id: match.id, created: false };
  }
  throw new Error(
    `an account already uses "${email}" or "${username}" but not both; nothing of the demo was written`,
  );
}
