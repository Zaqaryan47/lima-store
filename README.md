# Vesta Style Clone Fullstack

Սա Vesta.am-ի ոճով fullstack ecommerce starter նախագիծ է՝
- Frontend խանութ (`frontend`)
- Առանձին Admin panel (`admin`)
- Backend API (`backend`)
- Ապրանքների ավելացում / ջնջում / էջի կարգավորումներ
- Loading animation ապրանք ավելացնելիս և էջի փոփոխությունները պահելիս

## Ինչպես բացել

```bash
cd vesta_clone_fullstack
npm install
npm run dev
```

Այնուհետև բացիր.
- Storefront: `http://localhost:5173`
- Admin: `http://localhost:5174`
- API: `http://localhost:4000`

## Ինչ կա նախագծում

### Frontend
- Գլխավոր էջ
- Կատեգորիաներ
- Կատալոգ ֆիլտրերով
- Ապրանքի էջ
- Add to cart loading animation

### Admin
- Dashboard
- Ապրանքի ավելացում
- Ապրանքի ջնջում
- Hero / contact / topbar տեքստերի փոփոխություն
- Admin overlay loading state

## Ինչը կարող ես ավելացնել հետո
- Իրական login / JWT auth
- Cart + checkout
- Orders էջ adminka-ում
- Image upload UI
- SQLite կամ PostgreSQL
- Search suggestions
- SEO meta tags
- Wishlist / compare


## 2026-03-19 update
- Theme changed from furniture style to electronics/appliances style
- Blue/white visual palette inspired by Vesta home electronics layout
- Home categories and demo products replaced with electronics data
- Admin panel colors updated to match storefront


## 2026-03-19 second update
- Admin panel now supports category creation
- Product form labels were improved for clearer Armenian wording
- Product cards now show larger blue main price, crossed old price, and installment options for 12 / 24 / 36 months


## 2026-03-19 pro update
- Auto Chat ID via Telegram getUpdates
- Orders saved in backend data store
- Admin order history tab
- Notification sound when new order arrives in admin
- Telegram order image via sendPhoto and detailed message via sendMessage
