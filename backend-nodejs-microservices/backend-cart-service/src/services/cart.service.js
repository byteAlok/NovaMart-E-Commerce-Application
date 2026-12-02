import { cartItemRepository } from '../repositories/cartItem.repository.js';
import { tempCartRepository } from '../repositories/tempCart.repository.js';
import { cacheService } from '../cache/cache.service.js';
import { AppError } from '../middlewares/error.middleware.js';

function getCacheKey(owner) {
  return owner.type === 'user' ? `cart:user:${owner.id}` : `cart:guest:${owner.id}`;
}

function getRepo(owner) {
  return owner.type === 'user' ? cartItemRepository : tempCartRepository;
}

function formatCartDto(owner, rawItems) {
  const items = (rawItems || []).map((item) => {
    const unitPrice = Number(Number(item.unitPrice).toFixed(2));
    const quantity = Number(item.quantity);
    const lineTotal = Number((unitPrice * quantity).toFixed(2));
    return {
      productId: item.productId,
      sellerId: item.sellerId,
      productTitle: item.productTitle,
      productImage: item.productImage || null,
      unitPrice,
      quantity,
      lineTotal,
      currency: item.currency || 'USD',
    };
  });

  const itemCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = Number(items.reduce((acc, item) => acc + item.lineTotal, 0).toFixed(2));
  const currency = items[0]?.currency || 'USD';

  return {
    ownerType: owner.type,
    ownerId: owner.id,
    items,
    itemCount,
    subtotal,
    currency,
  };
}

export const cartService = {
  async getCart(owner) {
    const cacheKey = getCacheKey(owner);
    return cacheService.getOrSet(cacheKey, async () => {
      const items =
        owner.type === 'user'
          ? await cartItemRepository.findByUserId(owner.id)
          : await tempCartRepository.findByGuestId(owner.id);
      return formatCartDto(owner, items);
    });
  },

  async addItem(owner, item) {
    const repo = getRepo(owner);
    const items = await repo.upsertAddItem(owner.id, item);
    const dto = formatCartDto(owner, items);
    await cacheService.set(getCacheKey(owner), dto);
    return dto;
  },

  async updateItemQuantity(owner, productId, quantity) {
    const repo = getRepo(owner);
    const items = await repo.updateItemQuantity(owner.id, productId, quantity);
    if (!items) {
      throw new AppError(404, 'NOT_FOUND', 'Cart item not found');
    }
    const dto = formatCartDto(owner, items);
    await cacheService.set(getCacheKey(owner), dto);
    return dto;
  },

  async removeItem(owner, productId) {
    const repo = getRepo(owner);
    const items = await repo.removeItem(owner.id, productId);
    if (!items) {
      throw new AppError(404, 'NOT_FOUND', 'Cart item not found');
    }
    const dto = formatCartDto(owner, items);
    await cacheService.set(getCacheKey(owner), dto);
    return dto;
  },

  async clearCart(owner) {
    const repo = getRepo(owner);
    await repo.clearCart(owner.id);
    const dto = formatCartDto(owner, []);
    await cacheService.del(getCacheKey(owner));
    return dto;
  },

  async mergeGuestCart(userId, guestId) {
    const guestItems = await tempCartRepository.findByGuestId(guestId);
    let userItems;

    if (guestItems.length > 0) {
      for (const item of guestItems) {
        userItems = await cartItemRepository.upsertAddItem(userId, item);
      }
      await tempCartRepository.clearCart(guestId);
    } else {
      userItems = await cartItemRepository.findByUserId(userId);
    }

    const dto = formatCartDto({ type: 'user', id: userId }, userItems);
    await Promise.all([
      cacheService.set(`cart:user:${userId}`, dto),
      cacheService.del(`cart:guest:${guestId}`),
    ]);
    return dto;
  },
};
