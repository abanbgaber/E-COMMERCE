export const CacheKeys = {
  product: (id: string) =>
    `product:${id}`,

  productsList: (hash: string) =>
    `products:list:${hash}`,
};