import { MedusaContainer } from "@medusajs/framework";
import {
  ContainerRegistrationKeys,
  ProductStatus,
} from "@medusajs/framework/utils";
import {
  createInventoryLevelsWorkflow,
  createProductsWorkflow,
  updateProductsWorkflow,
} from "@medusajs/medusa/core-flows";

const DETOX_IMAGE_BASE_URL =
  process.env.DETOX_IMAGE_BASE_URL ?? "http://localhost:9100";

const detoxImageUrl = (fileName: string) =>
  `${DETOX_IMAGE_BASE_URL.replace(/\/$/, "")}/${fileName}`;

const MANUAL_DETOX_PRODUCTS = [
  {
    title: "Detox Hoodie",
    handle: "detox-hoodie",
    description: "A seeded hoodie used for mobile end-to-end test flows.",
    image: detoxImageUrl("detox-hoodie.jpg"),
    skuPrefix: "DETOX-HOODIE",
    priceEur: 25,
    category: "Sweatshirts",
  },
  {
    title: "Detox Cap",
    handle: "detox-cap",
    description: "A seeded cap used to verify product listing and cart flows.",
    image: detoxImageUrl("detox-cap.jpg"),
    skuPrefix: "DETOX-CAP",
    priceEur: 12,
    category: "Merch",
  },
  {
    title: "Detox Tote Bag",
    handle: "detox-tote-bag",
    description: "A seeded tote bag used to test low-price checkout paths.",
    image: detoxImageUrl("detox-tote-bag.jpg"),
    skuPrefix: "DETOX-TOTE",
    priceEur: 8,
    category: "Merch",
  },
  {
    title: "Detox Premium Jacket",
    handle: "detox-premium-jacket",
    description: "A seeded high-value product used for totals and cart assertions.",
    image: detoxImageUrl("detox-premium-jacket.jpg"),
    skuPrefix: "DETOX-JACKET",
    priceEur: 89,
    category: "Sweatshirts",
  },
  {
    title: "Detox Limited Socks",
    handle: "detox-limited-socks",
    description: "A seeded multi-size product used for variant selection tests.",
    image: detoxImageUrl("detox-limited-socks.jpg"),
    skuPrefix: "DETOX-SOCKS",
    priceEur: 6,
    category: "Merch",
  },
];

const CATALOG_PRODUCT_NAMES = [
  "Trail Jacket",
  "City Backpack",
  "Everyday Sneakers",
  "Canvas Wallet",
  "Travel Mug",
  "Desk Lamp",
  "Wireless Charger",
  "Linen Shirt",
  "Running Shorts",
  "Yoga Mat",
  "Ceramic Bowl",
  "Cotton Scarf",
  "Minimal Watch",
  "Laptop Sleeve",
  "Rain Coat",
  "Denim Shirt",
  "Wool Beanie",
  "Gym Bottle",
  "Leather Belt",
  "Summer Dress",
  "Garden Gloves",
  "Coffee Grinder",
  "Kitchen Scale",
  "Bath Towel",
  "Beach Sandals",
  "Reading Light",
  "Storage Basket",
  "Travel Pillow",
  "Classic Notebook",
  "Phone Stand",
  "Hiking Socks",
  "Fleece Vest",
  "Table Runner",
  "Wall Clock",
  "Lunch Box",
  "Training Tee",
  "Soft Blanket",
  "Scented Candle",
  "Crossbody Bag",
  "Polarized Sunglasses",
  "Desk Organizer",
  "Waterproof Pouch",
  "Baseball Cap",
  "Picnic Blanket",
  "Hand Cream",
  "Fitness Towel",
  "Portable Fan",
  "Cable Kit",
  "Travel Umbrella",
  "Warm Hoodie",
  "Cargo Pants",
  "Sleep Mask",
  "Tea Infuser",
  "Glass Carafe",
  "Utility Tote",
  "Slim Cardholder",
  "Bike Bottle",
  "Camp Lantern",
  "Cotton Pajamas",
  "Market Basket",
  "Foldable Stool",
  "Chef Apron",
  "Travel Duffle",
  "Pocket Notebook",
  "Daily Planner",
  "Sport Socks",
  "Lightweight Jacket",
  "Relaxed Chinos",
  "Ribbed Sweater",
  "Studio Leggings",
  "Canvas Cap",
  "Weekend Shirt",
];

const GENERATED_DETOX_PRODUCTS = CATALOG_PRODUCT_NAMES.map((name, index) => {
  const productNumber = String(index + 1).padStart(3, "0");
  const category = ["Shirts", "Sweatshirts", "Pants", "Merch"][index % 4];
  const priceEur = 7 + ((index * 5) % 95);

  return {
    title: `Detox ${name}`,
    handle: `detox-catalog-${productNumber}`,
    description: `Seeded catalog product ${productNumber} used for mobile list, detail, cart, and search-like end-to-end test coverage.`,
    image: detoxImageUrl(`detox-catalog-${productNumber}.jpg`),
    skuPrefix: `DETOX-CATALOG-${productNumber}`,
    priceEur,
    category,
  };
});

const DETOX_PRODUCTS = [...MANUAL_DETOX_PRODUCTS, ...GENERATED_DETOX_PRODUCTS];

export default async function seedDetoxProducts({
  container,
}: {
  container: MedusaContainer;
}) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const query = container.resolve(ContainerRegistrationKeys.QUERY);

  const { data: existingProducts } = await query.graph({
    entity: "product",
    fields: ["id", "handle", "thumbnail"],
    filters: {
      handle: DETOX_PRODUCTS.map((product) => product.handle),
    },
  });

  const existingHandles = new Set(existingProducts.map((product) => product.handle));
  const missingProducts = DETOX_PRODUCTS.filter(
    (product) => !existingHandles.has(product.handle)
  );

  const { data: shippingProfiles } = await query.graph({
    entity: "shipping_profile",
    fields: ["id"],
  });
  const shippingProfile = shippingProfiles[0];

  const { data: salesChannels } = await query.graph({
    entity: "sales_channel",
    fields: ["id", "name"],
  });
  const defaultSalesChannel =
    salesChannels.find((channel) => channel.name === "Default Sales Channel") ??
    salesChannels[0];

  const { data: categories } = await query.graph({
    entity: "product_category",
    fields: ["id", "name"],
  });

  if (!shippingProfile || !defaultSalesChannel) {
    throw new Error("Missing shipping profile or sales channel. Run the base Medusa seed first.");
  }

  if (missingProducts.length) {
    const { result: createdProducts } = await createProductsWorkflow(container).run({
      input: {
        products: missingProducts.map((product) => {
          const category = categories.find((cat) => cat.name === product.category);

          return {
            title: product.title,
            description: product.description,
            handle: product.handle,
            weight: 300,
            status: ProductStatus.PUBLISHED,
            shipping_profile_id: shippingProfile.id,
            category_ids: category ? [category.id] : [],
            images: [{ url: product.image }],
            options: [
              {
                title: "Size",
                values: ["S", "M", "L"],
              },
            ],
            variants: ["S", "M", "L"].map((size) => ({
              title: size,
              sku: `${product.skuPrefix}-${size}`,
              manage_inventory: true,
              options: {
                Size: size,
              },
              prices: [
                {
                  amount: product.priceEur,
                  currency_code: "eur",
                },
                {
                  amount: product.priceEur + 5,
                  currency_code: "usd",
                },
              ],
            })),
            sales_channels: [
              {
                id: defaultSalesChannel.id,
              },
            ],
          };
        }),
      },
    });

    logger.info(`Created ${createdProducts.length} Detox products.`);
  } else {
    logger.info("Detox products already exist. Nothing to create.");
  }

  const productsByHandle = new Map(
    existingProducts.map((product) => [product.handle, product])
  );

  if (missingProducts.length) {
    const { data: refreshedProducts } = await query.graph({
      entity: "product",
      fields: ["id", "handle", "thumbnail"],
      filters: {
        handle: DETOX_PRODUCTS.map((product) => product.handle),
      },
    });

    refreshedProducts.forEach((product) => {
      productsByHandle.set(product.handle, product);
    });
  }

  const productsWithOutdatedImages = DETOX_PRODUCTS.flatMap((product) => {
    const existingProduct = productsByHandle.get(product.handle);

    if (!existingProduct?.id || existingProduct.thumbnail === product.image) {
      return [];
    }

    return [
      {
        id: existingProduct.id,
        thumbnail: product.image,
        images: [{ url: product.image }],
      },
    ];
  });

  if (productsWithOutdatedImages.length) {
    await updateProductsWorkflow(container).run({
      input: {
        products: productsWithOutdatedImages,
      },
    });

    logger.info(
      `Updated image URLs for ${productsWithOutdatedImages.length} Detox products.`
    );
  } else {
    logger.info("Detox product image URLs are already current.");
  }

  const { data: stockLocations } = await query.graph({
    entity: "stock_location",
    fields: ["id"],
  });
  const stockLocation = stockLocations[0];

  if (stockLocation) {
    const { data: inventoryItems } = await query.graph({
      entity: "inventory_item",
      fields: ["id"],
    });

    const { data: inventoryLevels } = await query.graph({
      entity: "inventory_level",
      fields: ["inventory_item_id", "location_id"],
      filters: {
        location_id: stockLocation.id,
      },
    });

    const stockedItemIds = new Set(
      inventoryLevels.map((level) => level.inventory_item_id)
    );
    const unstockedItems = inventoryItems.filter(
      (item) => !stockedItemIds.has(item.id)
    );

    if (unstockedItems.length) {
      await createInventoryLevelsWorkflow(container).run({
        input: {
          inventory_levels: unstockedItems.map((item) => ({
            location_id: stockLocation.id,
            inventory_item_id: item.id,
            stocked_quantity: 1000,
          })),
        },
      });

      logger.info(`Created inventory levels for ${unstockedItems.length} inventory items.`);
    } else {
      logger.info("Inventory levels already exist. Nothing to create.");
    }
  }
}
