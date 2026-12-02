import crypto from 'node:crypto';
import { productRepository } from '../repositories/product.repository.js';
import { cacheService } from '../cache/cache.service.js';
import { storageService } from '../storage/storage.service.js';
import { AppError } from '../middlewares/error.middleware.js';

function slugifyTitle(title) {
  return String(title || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function buildPagination(page, limit, totalItems) {
  const totalPages = Math.max(1, Math.ceil(totalItems / limit));
  return {
    page,
    limit,
    totalItems,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
}

export const productService = {
  async listCategories() {
    return cacheService.getOrSet('products:categories', () => productRepository.findAllCategories());
  },

  async listProducts(queryParams) {
    const { page, limit } = queryParams;
    const { items, totalItems } = await productRepository.findProducts({
      ...queryParams,
      includeInactive: false,
    });
    return {
      items,
      pagination: buildPagination(page, limit, totalItems),
    };
  },

  async listSellerProducts(sellerId, queryParams) {
    const { page, limit } = queryParams;
    const { items, totalItems } = await productRepository.findProducts({
      ...queryParams,
      sellerId,
      includeInactive: true,
    });
    return {
      items,
      pagination: buildPagination(page, limit, totalItems),
    };
  },

  async getProductById(productId) {
    const product = await cacheService.getOrSet(`product:${productId}`, () =>
      productRepository.findById(productId),
    );
    if (!product) {
      throw new AppError(404, 'NOT_FOUND', 'Product not found');
    }
    return product;
  },

  async createProduct(sellerId, payload) {
    const category = await productRepository.findCategoryById(payload.categoryId);
    if (!category) {
      throw new AppError(404, 'NOT_FOUND', 'Category not found', [
        { field: 'categoryId', message: 'Specified category does not exist' },
      ]);
    }

    const id = crypto.randomUUID();
    const slug = `${slugifyTitle(payload.title)}-${id.slice(0, 8)}`;

    const product = await productRepository.createProduct({
      id,
      sellerId,
      categoryId: payload.categoryId,
      sku: payload.sku.trim(),
      title: payload.title.trim(),
      slug,
      description: payload.description.trim(),
      price: payload.price,
      currency: payload.currency,
      stockQuantity: payload.stockQuantity,
      isActive: payload.isActive,
    });

    await cacheService.set(`product:${product.id}`, product);
    return product;
  },

  async updateProduct(sellerId, productId, payload) {
    const existing = await productRepository.findById(productId);
    if (!existing) {
      throw new AppError(404, 'NOT_FOUND', 'Product not found');
    }
    if (existing.sellerId !== sellerId) {
      throw new AppError(403, 'FORBIDDEN', 'You can only update your own products');
    }

    if (payload.categoryId !== existing.categoryId) {
      const category = await productRepository.findCategoryById(payload.categoryId);
      if (!category) {
        throw new AppError(404, 'NOT_FOUND', 'Category not found');
      }
    }

    const slug = `${slugifyTitle(payload.title)}-${productId.slice(0, 8)}`;
    const updated = await productRepository.updateProduct(productId, {
      categoryId: payload.categoryId,
      title: payload.title.trim(),
      slug,
      description: payload.description.trim(),
      price: payload.price,
      currency: payload.currency,
      stockQuantity: payload.stockQuantity,
      isActive: payload.isActive,
    });

    await cacheService.set(`product:${productId}`, updated);
    return updated;
  },

  async deleteProduct(sellerId, productId) {
    const existing = await productRepository.findById(productId);
    if (!existing) {
      throw new AppError(404, 'NOT_FOUND', 'Product not found');
    }
    if (existing.sellerId !== sellerId) {
      throw new AppError(403, 'FORBIDDEN', 'You can only delete your own products');
    }

    await productRepository.deleteProduct(productId);
    await cacheService.del(`product:${productId}`);

    for (const img of existing.images || []) {
      if (img.key) {
        await storageService.deleteFile(img.key);
      }
    }
  },

  async uploadImages(sellerId, productId, files) {
    const existing = await productRepository.findById(productId);
    if (!existing) {
      throw new AppError(404, 'NOT_FOUND', 'Product not found');
    }
    if (existing.sellerId !== sellerId) {
      throw new AppError(403, 'FORBIDDEN', 'You can only upload images to your own products');
    }

    const currentImages = Array.isArray(existing.images) ? [...existing.images] : [];
    const newImages = [];

    for (const file of files) {
      const imageId = crypto.randomUUID();
      const fileName = `${productId}-${imageId}.${file.resolvedExtension}`;
      const uploaded = await storageService.uploadFile({
        buffer: file.buffer,
        folder: 'products',
        fileName,
        mimeType: file.mimetype,
      });
      newImages.push({
        id: imageId,
        url: uploaded.url,
        key: uploaded.key,
        isPrimary: currentImages.length === 0 && newImages.length === 0,
      });
    }

    const mergedImages = [...currentImages, ...newImages];
    const updated = await productRepository.updateImages(productId, mergedImages);
    await cacheService.set(`product:${productId}`, updated);

    return {
      productId,
      storageProvider: storageService.getProviderName(),
      images: updated.images,
    };
  },

  async deleteImage(sellerId, productId, imageId) {
    const existing = await productRepository.findById(productId);
    if (!existing) {
      throw new AppError(404, 'NOT_FOUND', 'Product not found');
    }
    if (existing.sellerId !== sellerId) {
      throw new AppError(403, 'FORBIDDEN', 'You can only modify your own products');
    }

    const currentImages = Array.isArray(existing.images) ? existing.images : [];
    const target = currentImages.find((img) => img.id === imageId);
    if (!target) {
      throw new AppError(404, 'NOT_FOUND', 'Product image not found');
    }

    const remaining = currentImages.filter((img) => img.id !== imageId);
    if (remaining.length > 0 && !remaining.some((img) => img.isPrimary)) {
      remaining[0] = { ...remaining[0], isPrimary: true };
    }

    const updated = await productRepository.updateImages(productId, remaining);
    await cacheService.set(`product:${productId}`, updated);

    if (target.key) {
      await storageService.deleteFile(target.key);
    }

    return updated.images;
  },

  async checkStock(items) {
    return productRepository.checkStockAvailability(items);
  },

  async deductStock(items) {
    try {
      const updatedProducts = await productRepository.deductStock(items);
      await Promise.all(updatedProducts.map((p) => cacheService.set(`product:${p.id}`, p)));
      return updatedProducts;
    } catch (err) {
      if (err?.code === 'INSUFFICIENT_STOCK') {
        throw new AppError(409, 'CONFLICT', err.message, err.details || []);
      }
      throw err;
    }
  },
};
