const Order = require('../models/Order');
const Product = require('../models/Product');
const CartItem = require('../models/CartItem');

exports.placeOrder = async (req, res, next) => {
  try {
    const { userName } = req.body;
    let rawItems = req.body.items;

    if (!userName) {
      return res.status(400).json({ success: false, message: 'userName is required' });
    }

    if (!rawItems) {
      const cartItems = await CartItem.find({ userName });
      rawItems = cartItems.map((c) => ({ productId: c.productId, quantity: c.quantity }));
    }

    if (!Array.isArray(rawItems) || rawItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No items provided and user cart is empty',
      });
    }

    let totalAmount = 0;
    const orderItems = [];
    const productsToUpdate = [];

    for (const item of rawItems) {
      if (!item.productId || typeof item.quantity !== 'number' || item.quantity <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Each item requires a valid productId and quantity > 0',
        });
      }

      const product = await Product.findById(item.productId);
      if (!product) {
        return res.status(404).json({
          success: false,
          message: `Product not found: ${item.productId}`,
        });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for "${product.productName}". Available: ${product.stock}`,
        });
      }

      totalAmount += product.price * item.quantity;
      orderItems.push({
        productId: product._id,
        quantity: item.quantity,
        price: product.price,
      });
      productsToUpdate.push({ product, qty: item.quantity });
    }

    for (const { product, qty } of productsToUpdate) {
      product.stock -= qty;
      await product.save();
    }

    const order = await Order.create({
      userName,
      items: orderItems,
      totalAmount,
      status: 'Placed',
    });

    if (!req.body.items) {
      await CartItem.deleteMany({ userName });
    }

    res.status(201).json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
};

exports.getAllOrders = async (req, res, next) => {
  try {
    const filter = req.query.userName ? { userName: req.query.userName } : {};
    const orders = await Order.find(filter).populate('items.productId');
    res.status(200).json({ success: true, count: orders.length, data: orders });
  } catch (err) {
    next(err);
  }
};

exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const allowedStatuses = ['Placed', 'Shipped', 'Delivered'];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed values: ${allowedStatuses.join(', ')}`,
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    res.status(200).json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
};
