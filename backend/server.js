import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { nanoid } from 'nanoid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataFile = path.join(__dirname, 'data', 'store.json');
const uploadsDir = path.join(__dirname, 'uploads');

if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use('/uploads', express.static(uploadsDir));

const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, uploadsDir),
  filename: (_, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/\s+/g, '-')}`)
});
const upload = multer({ storage });

const ensureStoreShape = (store) => ({
  settings: store.settings || {},
  categories: Array.isArray(store.categories) ? store.categories : [],
  subcategories: Array.isArray(store.subcategories) ? store.subcategories : [],
  products: Array.isArray(store.products) ? store.products.map((item, index) => ({ ...item, subcategoryId: item.subcategoryId || '', topSale: Boolean(item.topSale), topSaleOrder: Number(item.topSaleOrder ?? index + 1) })) : [],
  orders: Array.isArray(store.orders) ? store.orders : []
});

const readStore = () => ensureStoreShape(JSON.parse(fs.readFileSync(dataFile, 'utf8')));
const writeStore = (data) => fs.writeFileSync(dataFile, JSON.stringify(ensureStoreShape(data), null, 2), 'utf8');
const slugify = (text = '') => text.toLowerCase().trim().replace(/[^a-z0-9\u0531-\u0587\s-]/g, '').replace(/\s+/g, '-');
const normalizeDescription = (text = '') => String(text).trim().replace(/\s+/g, ' ');
const formatPrice = (value) => Number(value || 0).toLocaleString('en-US');

const publicStore = (store) => ({
  ...store,
  settings: {
    ...store.settings,
    telegramBotToken: undefined,
    telegramChatId: undefined
  }
});

const escapeHtml = (value = '') => String(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;');

const getAutoChatId = async (token) => {
  const response = await fetch(`https://api.telegram.org/bot${token}/getUpdates`);
  const data = await response.json();
  if (!response.ok || !data.ok) throw new Error(data.description || 'Չհաջողվեց ստանալ Telegram updates');
  const updates = data.result || [];
  const candidates = updates.slice().reverse().map((item) => item.message?.chat?.id || item.callback_query?.message?.chat?.id).filter(Boolean);
  return candidates[0] || null;
};

const buildTelegramMessage = ({ order }) => {
  const { customer, items, total, id } = order;
  const lines = [
    `🛒 <b>Նոր պատվեր #${escapeHtml(id)}</b>`,
    '',
    `<b>Անուն</b>: ${escapeHtml(customer.fullName || '-')}`,
    `<b>Հեռախոս</b>: ${escapeHtml(customer.phone || '-')}`,
    `<b>Email</b>: ${escapeHtml(customer.email || '-')}`,
    `<b>Քաղաք</b>: ${escapeHtml(customer.city || '-')}`,
    `<b>Հասցե</b>: ${escapeHtml(customer.address || '-')}`,
    `<b>Նշում</b>: ${escapeHtml(customer.note || '-')}`,
    '',
    '<b>Ապրանքներ</b>:'
  ];
  items.forEach((item, index) => {
    lines.push(`${index + 1}. ${escapeHtml(item.name)}`);
    lines.push(`   • Քանակ: ${item.qty}`);
    lines.push(`   • Գին: ${formatPrice(item.price)} ֏`);
    lines.push(`   • Ընդամենը: ${formatPrice(Number(item.price || 0) * Number(item.qty || 1))} ֏`);
  });
  lines.push('', `<b>Ընդհանուր</b>: ${formatPrice(total)} ֏`);
  return lines.join('\n');
};

const callTelegram = async (token, method, payload) => {
  const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await response.json();
  if (!response.ok || !data.ok) throw new Error(data.description || `Telegram ${method} failed`);
  return data;
};

const sendTelegramOrder = async (order) => {
  const store = readStore();
  const token = store.settings.telegramBotToken;
  if (!token) throw new Error('Admin բաժնում լրացրու Telegram Bot Token դաշտը։');

  const chatId = store.settings.telegramChatId || await getAutoChatId(token);
  if (!chatId) throw new Error('Գրի՛ր bot-ին գոնե 1 հաղորդագրություն, որ համակարգը ավտոմատ գտնի chat id-ն։');

  if (!store.settings.telegramChatId) {
    store.settings.telegramChatId = String(chatId);
    writeStore(store);
  }

  const firstImage = order.items.find((item) => item.image)?.image;
  if (firstImage) {
    try {
      await callTelegram(token, 'sendPhoto', {
        chat_id: chatId,
        photo: firstImage,
        caption: `Պատվեր #${order.id} • ${order.items[0].name}`
      });
    } catch (error) {
      console.warn('sendPhoto failed:', error.message);
    }
  }

  return callTelegram(token, 'sendMessage', {
    chat_id: chatId,
    text: buildTelegramMessage({ order }),
    parse_mode: 'HTML'
  });
};

app.get('/api/health', (_, res) => res.json({ ok: true }));
app.get('/api/store', (_, res) => res.json(publicStore(readStore())));
app.get('/api/admin/store', (_, res) => res.json(readStore()));
app.get('/api/products', (req, res) => {
  const { category, subcategory, q } = req.query;
  let { products } = readStore();
  if (category) products = products.filter((p) => p.categoryId === category);
  if (subcategory) products = products.filter((p) => p.subcategoryId === subcategory);
  if (q) products = products.filter((p) => `${p.name} ${p.brand} ${p.description}`.toLowerCase().includes(String(q).toLowerCase()));
  res.json(products);
});
app.get('/api/products/:slug', (req, res) => {
  const { products } = readStore();
  const product = products.find((p) => p.slug === req.params.slug || p.id === req.params.slug);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
});

app.post('/api/upload', upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'Image is required' });
  res.json({ imageUrl: `http://localhost:4000/uploads/${req.file.filename}` });
});

app.post('/api/orders', async (req, res) => {
  try {
    const { customer, items, total } = req.body || {};
    if (!customer?.fullName || !customer?.phone || !customer?.city || !customer?.address) {
      return res.status(400).json({ message: 'Լրացրու պարտադիր դաշտերը։' });
    }
    if (!Array.isArray(items) || !items.length) {
      return res.status(400).json({ message: 'Զամբյուղում ապրանք չկա։' });
    }

    const store = readStore();
    const order = {
      id: nanoid(6).toUpperCase(),
      createdAt: new Date().toISOString(),
      customer,
      items,
      total
    };
    store.orders = [order, ...(store.orders || [])];
    writeStore(store);

    const telegramResult = await sendTelegramOrder(order);
    res.status(201).json({ ok: true, orderId: order.id, telegram: telegramResult.result?.message_id || true });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Order send failed' });
  }
});

app.post('/api/admin/products', (req, res) => {
  const store = readStore();
  const body = req.body;
  const price = Number(body.price || 0);
  const oldPrice = Number(body.oldPrice || 0);
  const product = {
    id: nanoid(8),
    slug: slugify(body.slug || body.name),
    name: body.name,
    categoryId: body.categoryId,
    subcategoryId: body.subcategoryId || '',
    brand: body.brand || '',
    sku: body.sku || '',
    availability: body.availability || (Number(body.stock || 0) > 0 ? 'in_stock' : 'out_of_stock'),
    price,
    oldPrice,
    stock: Number(body.stock || 0),
    badge: body.badge || '',
    description: normalizeDescription(body.description),
    image: body.image || '',
    gallery: Array.isArray(body.gallery) && body.gallery.length ? [body.image, ...body.gallery].filter(Boolean) : [body.image].filter(Boolean),
    features: Array.isArray(body.features) ? body.features : [],
    priceColor: body.priceColor || '#0d5cc4',
    oldPriceColor: body.oldPriceColor || '#87a1be',
    topSale: Boolean(body.topSale),
    topSaleOrder: Number(body.topSaleOrder || (store.products.filter((item) => item.topSale).length + 1))
  };
  store.products.unshift(product);
  writeStore(store);
  res.status(201).json(product);
});

app.put('/api/admin/products/:id', (req, res) => {
  const store = readStore();
  const index = store.products.findIndex((p) => p.id === req.params.id);
  if (index === -1) return res.status(404).json({ message: 'Product not found' });
  store.products[index] = {
    ...store.products[index],
    ...req.body,
    subcategoryId: req.body.subcategoryId ?? store.products[index].subcategoryId ?? '',
    description: normalizeDescription(req.body.description ?? store.products[index].description),
    availability: req.body.availability || store.products[index].availability || (Number(req.body.stock ?? store.products[index].stock ?? 0) > 0 ? 'in_stock' : 'out_of_stock'),
    topSale: typeof req.body.topSale === 'boolean' ? req.body.topSale : Boolean(store.products[index].topSale),
    topSaleOrder: Number(req.body.topSaleOrder ?? store.products[index].topSaleOrder ?? 999),
    slug: slugify(req.body.slug || req.body.name || store.products[index].name),
    gallery: Array.isArray(req.body.gallery) && req.body.gallery.length ? [req.body.image || store.products[index].image, ...req.body.gallery].filter(Boolean) : (req.body.image ? [req.body.image] : store.products[index].gallery)
  };
  writeStore(store);
  res.json(store.products[index]);
});

app.delete('/api/admin/products/:id', (req, res) => {
  const store = readStore();
  store.products = store.products.filter((p) => p.id !== req.params.id);
  writeStore(store);
  res.json({ ok: true });
});

app.put('/api/admin/settings', (req, res) => {
  const store = readStore();
  store.settings = { ...store.settings, ...req.body };
  writeStore(store);
  res.json(store.settings);
});

app.post('/api/admin/categories', (req, res) => {
  const store = readStore();
  const category = {
    id: nanoid(8),
    name: req.body.name,
    slug: slugify(req.body.slug || req.body.name),
    image: req.body.image || ''
  };
  store.categories.push(category);
  writeStore(store);
  res.status(201).json(category);
});

app.post('/api/admin/subcategories', (req, res) => {
  const store = readStore();
  const categoryExists = store.categories.some((item) => item.id === req.body.categoryId);
  if (!categoryExists) return res.status(400).json({ message: 'Սկզբում ընտրիր մայր կատեգորիան։' });
  const subcategory = {
    id: nanoid(8),
    categoryId: req.body.categoryId,
    name: req.body.name,
    slug: slugify(req.body.slug || req.body.name)
  };
  store.subcategories.push(subcategory);
  writeStore(store);
  res.status(201).json(subcategory);
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
