const CartItem = require('../models/CartItem');
const Product = require('../models/Product');

exports.addToCart = async (req, res, next) => {
  try {
    const { userName, productId, quantity } = req.body;

    if (!userName || !productId || quantity === undefined) {
      return res.status(400).json({
        success: false,
        message: 'userName, productId, and quantity are required',
      });
    }

    if (typeof quantity !== 'number' || quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: 'quantity must be greater than zero',
      });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    if (product.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock. Available stock: ${product.stock}`,
      });
    }

    const existingItem = await CartItem.findOne({ userName, productId });
    if (existingItem) {
      const newQuantity = existingItem.quantity + quantity;
      if (product.stock < newQuantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for total quantity ${newQuantity}. Available: ${product.stock}`,
        });
      }
      existingItem.quantity = newQuantity;
      await existingItem.save();
      await existingItem.populate('productId');
      return res.status(200).json({ success: true, data: existingItem });
    }

    const cartItem = await CartItem.create({ userName, productId, quantity });
    await cartItem.populate('productId');
    res.status(201).json({ success: true, data: cartItem });
  } catch (err) {
    next(err);
  }
};

exports.getCartByUser = async (req, res, next) => {
  try {
    const items = await CartItem.find({ userName: req.params.userName }).populate('productId');
    res.status(200).json({ success: true, count: items.length, data: items });
  } catch (err) {
    next(err);
  }
};

exports.updateCartItem = async (req, res, next) => {
  try {
    const { quantity } = req.body;

    if (typeof quantity !== 'number' || quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: 'quantity must be greater than zero',
      });
    }

    const cartItem = await CartItem.findById(req.params.id);
    if (!cartItem) {
      return res.status(404).json({ success: false, message: 'Cart item not found' });
    }

    const product = await Product.findById(cartItem.productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Associated product not found' });
    }

    if (product.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock. Available stock: ${product.stock}`,
      });
    }

    cartItem.quantity = quantity;
    await cartItem.save();
    await cartItem.populate('productId');
    res.status(200).json({ success: true, data: cartItem });
  } catch (err) {
    next(err);
  }
};

exports.removeCartItem = async (req, res, next) => {
  try {
    const cartItem = await CartItem.findByIdAndDelete(req.params.id);
    if (!cartItem) {
      return res.status(404).json({ success: false, message: 'Cart item not found' });
    }
    res.status(200).json({ success: true, message: 'Item removed from cart', data: cartItem });
  } catch (err) {
    next(err);
  }
};
