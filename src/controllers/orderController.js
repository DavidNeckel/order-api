const Order = require("../models/Order");
const AppError = require("../utils/appError");
const { mapOrderPayload, normalizeOrderId } = require("../services/orderMapper");

async function createOrder(req, res, next) {
  try {
    const { numeroPedido, valorTotal, dataCriacao, items } = req.body;

    if (!numeroPedido || valorTotal === undefined || !dataCriacao || !items) {
      return next(new AppError("Campos obrigatórios ausentes", 400));
    }

    if (!Array.isArray(items) || items.length === 0) {
      return next(new AppError("O pedido deve ter ao menos um item", 400));
    }

    const mappedOrder = mapOrderPayload(req.body);

    if (!mappedOrder.orderId) {
      return next(new AppError("Número do pedido inválido", 400));
    }

    if (Number.isNaN(mappedOrder.value)) {
      return next(new AppError("valorTotal inválido", 400));
    }

    if (Number.isNaN(mappedOrder.creationDate.getTime())) {
      return next(new AppError("dataCriacao inválida", 400));
    }

    const existingOrder = await Order.findOne({ orderId: mappedOrder.orderId });

    if (existingOrder) {
      return next(new AppError("Já existe um pedido com esse orderId", 409));
    }

    const order = await Order.create(mappedOrder);

    res.status(201).json({
      success: true,
      message: "Pedido criado com sucesso",
      data: order
    });
  } catch (error) {
    next(error);
  }
}

async function getOrderById(req, res, next) {
  try {
    const orderId = normalizeOrderId(req.params.orderId);

    const order = await Order.findOne({ orderId });

    if (!order) {
      return next(new AppError("Pedido não encontrado", 404));
    }

    res.status(200).json({
      success: true,
      data: order
    });
  } catch (error) {
    next(error);
  }
}

async function listOrders(req, res, next) {
  try {
    const orders = await Order.find().sort({ creationDate: -1 });

    res.status(200).json({
      success: true,
      total: orders.length,
      data: orders
    });
  } catch (error) {
    next(error);
  }
}

async function updateOrder(req, res, next) {
  try {
    const orderId = normalizeOrderId(req.params.orderId);

    const currentOrder = await Order.findOne({ orderId });

    if (!currentOrder) {
      return next(new AppError("Pedido não encontrado", 404));
    }

    const payload = {
      numeroPedido: req.body.numeroPedido || orderId,
      valorTotal: req.body.valorTotal,
      dataCriacao: req.body.dataCriacao,
      items: req.body.items
    };

    if (payload.valorTotal === undefined || !payload.dataCriacao || !payload.items) {
      return next(new AppError("Para atualizar, envie valorTotal, dataCriacao e items", 400));
    }

    const mappedOrder = mapOrderPayload(payload);

    const updatedOrder = await Order.findOneAndUpdate(
      { orderId },
      mappedOrder,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: "Pedido atualizado com sucesso",
      data: updatedOrder
    });
  } catch (error) {
    next(error);
  }
}

async function deleteOrder(req, res, next) {
  try {
    const orderId = normalizeOrderId(req.params.orderId);

    const deletedOrder = await Order.findOneAndDelete({ orderId });

    if (!deletedOrder) {
      return next(new AppError("Pedido não encontrado", 404));
    }

    res.status(200).json({
      success: true,
      message: "Pedido removido com sucesso"
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createOrder,
  getOrderById,
  listOrders,
  updateOrder,
  deleteOrder
};