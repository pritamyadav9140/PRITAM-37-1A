import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown, ArrowLeft, ArrowRight, Check, ChevronDown, CircleHelp, CreditCard,
  Heart, Menu, Minus, PackageCheck, Plus, Search, ShieldCheck, ShoppingBag,
  SlidersHorizontal, Sparkles, Store as StoreIcon, Trash2, Truck, X,
} from 'lucide-react';

const initialProducts = [
  { id: 'mug', name: 'Stoneware everyday mug', category: 'Home', price: 28, oldPrice: null, color: 'Sand', image: 'photo-1514228742587-6b1558fcca3d', description: 'A hand-finished stoneware mug made for slow mornings and long conversations.', badge: 'Bestseller' },
  { id: 'tote', name: 'Market day canvas tote', category: 'Accessories', price: 34, oldPrice: null, color: 'Natural', image: 'photo-1544816155-12df9643f363', description: 'A sturdy, everyday carry-all cut from responsibly sourced cotton canvas.', badge: 'Made to last' },
  { id: 'lamp', name: 'Sculpted table lamp', category: 'Home', price: 128, oldPrice: 156, color: 'Warm white', image: 'photo-1507473885765-e6ed057f782c', description: 'Soft, sculptural lighting that brings a little warmth to any corner.', badge: 'Save 18%' },
  { id: 'bottle', name: 'Refillable glass bottle', category: 'Wellness', price: 42, oldPrice: null, color: 'Forest', image: 'photo-1602143407151-7111542de6e8', description: 'Keep your daily ritual close with a leakproof bottle and a replaceable cap.', badge: 'Plastic-free' },
  { id: 'linen', name: 'Washed linen throw', category: 'Home', price: 96, oldPrice: null, color: 'Oatmeal', image: 'photo-1600210492486-724fe5c67fb0', description: 'Stonewashed European linen with a relaxed drape and year-round comfort.', badge: '' },
  { id: 'soap', name: 'Botanical hand wash set', category: 'Wellness', price: 38, oldPrice: null, color: 'Citrus + cedar', image: 'photo-1608571423902-eed4a5ad8108', description: 'A gentle, plant-based wash paired with a refill pouch to use again.', badge: 'Refillable' },
  { id: 'tray', name: 'Oak catchall tray', category: 'Home', price: 46, oldPrice: null, color: 'Natural oak', image: 'photo-1490312278390-ab64016e0aa9', description: 'A simple solid-oak landing spot for keys, jewelry, and everyday bits.', badge: '' },
  { id: 'scarf', name: 'Everyday cotton scarf', category: 'Accessories', price: 52, oldPrice: null, color: 'Terracotta', image: 'photo-1601924994987-69e26d50dc26', description: 'Lightweight organic cotton, woven with a soft texture and subtle color.', badge: 'Small batch' },
];

const categories = ['All goods', 'Home', 'Accessories', 'Wellness'];
const money = (amount) => `$${Number(amount).toFixed(2)}`;
const load = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
};

function Store() {
  const [products, setProducts] = useState(() => load('cg-products', initialProducts));
  const [cart, setCart] = useState(() => load('cg-cart', {}));
  const [orders, setOrders] = useState(() => load('cg-orders', []));
  const [page, setPage] = useState('shop');
  const [category, setCategory] = useState('All goods');
  const [query, setQuery] = useState('');
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [successOrder, setSuccessOrder] = useState(null);
  const [editing, setEditing] = useState(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [sort, setSort] = useState('featured');

  useEffect(() => localStorage.setItem('cg-products', JSON.stringify(products)), [products]);
  useEffect(() => localStorage.setItem('cg-cart', JSON.stringify(cart)), [cart]);
  useEffect(() => localStorage.setItem('cg-orders', JSON.stringify(orders)), [orders]);

  const filtered = useMemo(() => {
    const result = products.filter((product) => {
      const matchesCategory = category === 'All goods' || product.category === category;
      const matchesQuery = `${product.name} ${product.description} ${product.category}`.toLowerCase().includes(query.toLowerCase());
      return matchesCategory && matchesQuery;
    });
    if (sort === 'price-low') result.sort((a, b) => a.price - b.price);
    if (sort === 'price-high') result.sort((a, b) => b.price - a.price);
    return result;
  }, [products, category, query, sort]);

  const cartItems = useMemo(() => Object.entries(cart)
    .map(([id, quantity]) => ({ product: products.find((item) => item.id === id), quantity }))
    .filter((item) => item.product && item.quantity > 0), [cart, products]);
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const shipping = subtotal === 0 || subtotal >= 75 ? 0 : 6;

  function addToCart(product) {
    setCart((current) => ({ ...current, [product.id]: (current[product.id] || 0) + 1 }));
    setCartOpen(true);
  }

  function changeQuantity(id, amount) {
    setCart((current) => {
      const next = { ...current, [id]: (current[id] || 0) + amount };
      if (next[id] <= 0) delete next[id];
      return next;
    });
  }

  function placeOrder(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const order = {
      id: `CG-${Date.now().toString().slice(-7)}`,
      date: new Date().toISOString(),
      items: cartItems.map(({ product, quantity }) => ({ id: product.id, name: product.name, image: product.image, price: product.price, quantity })),
      total: subtotal + shipping,
      customer: `${form.get('firstName')} ${form.get('lastName')}`,
      email: form.get('email'),
      status: 'Confirmed',
    };
    setOrders((current) => [order, ...current]);
    setCart({});
    setCheckoutOpen(false);
    setCartOpen(false);
    setSuccessOrder(order);
    setPage('orders');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function saveProduct(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const item = {
      id: editing?.id || `item-${Date.now()}`,
      name: String(form.get('name')).trim(),
      category: String(form.get('category')),
      price: Number(form.get('price')),
      color: String(form.get('color')).trim(),
      image: String(form.get('image')).trim(),
      description: String(form.get('description')).trim(),
      badge: String(form.get('badge')).trim(),
      oldPrice: null,
    };
    if (!item.name || !item.description || !item.image || !Number.isFinite(item.price) || item.price <= 0) return;
    setProducts((current) => editing
      ? current.map((product) => product.id === editing.id ? item : product)
      : [item, ...current]);
    setEditing(null);
  }

  return (
    <div className="app-shell">
      <div className="announcement"><Sparkles size={14} /> Thoughtful things, made to be kept <span className="announcement-dot">·</span> Free shipping on orders over $75 <ArrowRight size={14} /></div>
      <header className="site-header">
        <button className="mobile-menu icon-button" aria-label="Toggle menu" onClick={() => setMobileMenu(!mobileMenu)}><Menu size={21} /></button>
        <button className="wordmark" onClick={() => { setPage('shop'); setCategory('All goods'); }}>common<span>goods</span><i>.</i></button>
        <nav className={mobileMenu ? 'main-nav is-open' : 'main-nav'}>
          <button className={page === 'shop' ? 'nav-link active' : 'nav-link'} onClick={() => { setPage('shop'); setMobileMenu(false); }}>Shop all</button>
          <button className={page === 'orders' ? 'nav-link active' : 'nav-link'} onClick={() => { setPage('orders'); setSuccessOrder(null); setMobileMenu(false); }}>Your orders</button>
          <button className={page === 'seller' ? 'nav-link active' : 'nav-link'} onClick={() => { setPage('seller'); setMobileMenu(false); }}>Seller studio</button>
        </nav>
        <div className="header-actions">
          <button className="icon-button search-toggle" aria-label="Search products" onClick={() => { setPage('shop'); document.getElementById('product-search')?.focus(); }}><Search size={19} /></button>
          <button className="icon-button favorites-button" aria-label="Favorites"><Heart size={19} /></button>
          <button className="cart-button" onClick={() => setCartOpen(true)} aria-label={`Open cart, ${cartCount} items`}><ShoppingBag size={18} /><span>Bag</span><b>{cartCount}</b></button>
        </div>
      </header>

      {page === 'shop' && <>
        <main>
          <section className="hero">
            <div className="hero-copy">
              <span className="eyebrow"><span className="eyebrow-line" /> A little more considered</span>
              <h1>Good things.<br /><em>For everyday.</em></h1>
              <p>Objects for the spaces you live in and the life you make. Thoughtfully sourced, made to last, and always a joy to use.</p>
              <button className="button button-dark" onClick={() => document.getElementById('shop-grid').scrollIntoView({ behavior: 'smooth' })}>Explore the collection <ArrowDown size={16} /></button>
              <div className="hero-footnote"><span className="avatar-stack"><i>J</i><i>A</i><i>M</i></span><span>Loved by <strong>2,400+</strong> thoughtful homes</span></div>
            </div>
            <div className="hero-image-wrap">
              <img src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=85" alt="Warm, natural living room with considered home objects" />
              <div className="image-label"><span>THE SLOW LIVING EDIT</span><strong>Find your everyday ritual <ArrowRight size={15} /></strong></div>
              <span className="hero-scribble">Made with intention</span>
            </div>
            <div className="hero-side-note">OBJECTS FOR A LIFE WELL LIVED&nbsp; — &nbsp;EST. 2021</div>
          </section>

          <section className="promise-strip">
            <div><span className="promise-icon"><PackageCheck size={18} /></span><span><strong>Considered materials</strong><small>Better by design</small></span></div>
            <div><span className="promise-icon"><Truck size={18} /></span><span><strong>Free shipping over $75</strong><small>On us, always</small></span></div>
            <div><span className="promise-icon"><ShieldCheck size={18} /></span><span><strong>Good for the long run</strong><small>Quality you can feel</small></span></div>
            <div><span className="promise-icon"><Heart size={18} /></span><span><strong>Small makers, big care</strong><small>People over production</small></span></div>
          </section>

          <section className="shop-section" id="shop-grid">
            <div className="section-heading">
              <div><span className="eyebrow">THE GOOD STUFF</span><h2>Find your <em>favorite.</em></h2></div>
              <p>Fewer, better things. All made with a little more thought.</p>
            </div>
            <div className="catalog-toolbar">
              <div className="category-list">{categories.map((item) => <button key={item} className={category === item ? 'category-chip selected' : 'category-chip'} onClick={() => setCategory(item)}>{item}</button>)}</div>
              <div className="toolbar-right">
                <label className="search-field"><Search size={16} /><input id="product-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find something..." /><button aria-label="Clear search" onClick={() => setQuery('')}><X size={14} /></button></label>
                <label className="sort-select"><SlidersHorizontal size={15} /><select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort products"><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select><ChevronDown size={14} /></label>
              </div>
            </div>
            <div className="product-grid">
              {filtered.map((product, index) => <ProductCard key={product.id} product={product} index={index} onAdd={() => addToCart(product)} />)}
              {filtered.length === 0 && <div className="empty-products"><Search size={25} /><h3>No goods found</h3><p>Try a different search or browse another category.</p><button className="text-button" onClick={() => { setQuery(''); setCategory('All goods'); }}>Show all goods <ArrowRight size={15} /></button></div>}
            </div>
            <div className="view-all"><span>{filtered.length} thoughtful finds</span><span className="view-all-rule" /><span>Showing all goods</span></div>
          </section>

          <section className="quote-banner">
            <span className="quote-mark">“</span>
            <blockquote>Buy less, choose well, <em>make it last.</em></blockquote>
            <span className="quote-attribution">— A GOOD THING TO LIVE BY</span>
            <div className="quote-stamp">GOOD<br />GOODS<br /><i>✳</i></div>
          </section>
          <section className="newsletter">
            <div><span className="eyebrow">A NOTE FROM US</span><h2>Good things, <em>in your inbox.</em></h2><p>New finds, little rituals, and the occasional very good recipe.</p></div>
            <form onSubmit={(event) => { event.preventDefault(); event.currentTarget.reset(); window.alert('You’re on the list. Look out for a note from us soon!'); }}><input type="email" placeholder="Your email address" required aria-label="Email address" /><button type="submit" className="button button-dark">Count me in <ArrowRight size={15} /></button><small>By subscribing, you agree to receive the occasional thoughtful email.</small></form>
          </section>
        </main>
        <Footer onShop={() => window.scrollTo({ top: 0, behavior: 'smooth' })} />
      </>}

      {page === 'orders' && <OrdersPage orders={orders} successOrder={successOrder} onShop={() => { setPage('shop'); setSuccessOrder(null); }} />}
      {page === 'seller' && <SellerPage products={products} onEdit={(product) => setEditing(product)} onDelete={(id) => {
        if (window.confirm('Remove this product from your store?')) setProducts((current) => current.filter((product) => product.id !== id));
      }} onNew={() => setEditing({})} />}

      {cartOpen && <div className="overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setCartOpen(false); }}>
        <aside className="cart-drawer">
          <div className="drawer-heading"><div><span className="eyebrow">YOUR GOOD FINDS</span><h2>Your bag <span>({cartCount})</span></h2></div><button className="icon-button" aria-label="Close cart" onClick={() => setCartOpen(false)}><X size={21} /></button></div>
          {cartItems.length === 0 ? <div className="empty-cart"><span className="empty-bag"><ShoppingBag size={25} /></span><h3>Your bag is taking a breather.</h3><p>It's a good time to find something you'll love.</p><button className="button button-dark" onClick={() => { setCartOpen(false); setPage('shop'); }}>Explore the collection <ArrowRight size={15} /></button></div> : <>
            <div className="cart-items">{cartItems.map(({ product, quantity }) => <div className="cart-item" key={product.id}><img src={imageUrl(product.image, 180)} alt="" /><div className="cart-item-info"><strong>{product.name}</strong><small>{product.color}</small><div className="quantity-control"><button aria-label="Decrease quantity" onClick={() => changeQuantity(product.id, -1)}><Minus size={13} /></button><span>{quantity}</span><button aria-label="Increase quantity" onClick={() => changeQuantity(product.id, 1)}><Plus size={13} /></button></div></div><div className="cart-item-price">{money(product.price * quantity)}<button aria-label={`Remove ${product.name}`} onClick={() => setCart((current) => { const next = { ...current }; delete next[product.id]; return next; })}><Trash2 size={14} /></button></div></div>)}</div>
            {subtotal < 75 && <div className="shipping-note"><Truck size={16} /><span>You’re <strong>{money(75 - subtotal)} away</strong> from free shipping</span></div>}
            <div className="cart-summary"><div><span>Subtotal</span><strong>{money(subtotal)}</strong></div><div><span>Shipping</span><strong>{shipping === 0 ? 'Free' : money(shipping)}</strong></div><p>Taxes calculated at checkout</p><div className="cart-total"><span>Total</span><strong>{money(subtotal + shipping)}</strong></div><button className="button button-dark checkout-button" onClick={() => setCheckoutOpen(true)}>Continue to checkout <ArrowRight size={16} /></button><small><ShieldCheck size={14} /> Secure demo checkout · no real payment is processed</small></div>
          </>}
        </aside>
      </div>}

      {checkoutOpen && <div className="overlay modal-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setCheckoutOpen(false); }}>
        <section className="checkout-modal">
          <div className="checkout-top"><button className="text-button" onClick={() => setCheckoutOpen(false)}><ArrowLeft size={15} /> Back to bag</button><button className="icon-button" aria-label="Close checkout" onClick={() => setCheckoutOpen(false)}><X size={20} /></button></div>
          <div className="checkout-content">
            <div className="checkout-form-column"><span className="eyebrow">ALMOST YOURS</span><h2>Checkout</h2><p className="demo-notice"><CircleHelp size={15} /> Demo checkout only. Use any details; no real payment is collected.</p>
              <form id="checkout-form" onSubmit={placeOrder}>
                <div className="form-section-heading"><h3>Contact</h3><span>Already a customer? <button type="button" className="text-button">Sign in</button></span></div>
                <label className="field-label">Email address<input name="email" type="email" placeholder="you@example.com" required /></label>
                <div className="form-section-heading"><h3>Delivery</h3></div>
                <div className="form-row"><label className="field-label">First name<input name="firstName" required /></label><label className="field-label">Last name<input name="lastName" required /></label></div>
                <label className="field-label">Address<input name="address" placeholder="Street address" required /></label>
                <div className="form-row"><label className="field-label">City<input name="city" required /></label><label className="field-label">Postal code<input name="postalCode" required /></label></div>
                <div className="form-section-heading payment-heading"><h3><CreditCard size={17} /> Payment</h3><span className="demo-pill">DEMO</span></div>
                <div className="payment-placeholder"><div><span>Card number</span><span>•••• •••• •••• 4242</span></div><div><span>Expiry</span><span>CVC</span></div><p>Test payment method — nothing will be charged.</p></div>
                <button className="button button-dark place-order" type="submit">Place demo order · {money(subtotal + shipping)} <ArrowRight size={16} /></button>
              </form>
            </div>
            <div className="checkout-order-summary"><h3>Your bag <span>({cartCount} items)</span></h3>{cartItems.map(({ product, quantity }) => <div className="checkout-line" key={product.id}><div className="checkout-product-image"><img src={imageUrl(product.image, 120)} alt="" /><span>{quantity}</span></div><span>{product.name}</span><strong>{money(product.price * quantity)}</strong></div>)}<div className="summary-rule" /><div className="summary-total"><span>Subtotal</span><span>{money(subtotal)}</span></div><div className="summary-total"><span>Shipping</span><span>{shipping === 0 ? 'Free' : money(shipping)}</span></div><div className="summary-total final"><strong>Total</strong><strong>{money(subtotal + shipping)}</strong></div><div className="checkout-reassurance"><ShieldCheck size={17} /> Secure demo checkout</div></div>
          </div>
        </section>
      </div>}

      {editing && <div className="overlay modal-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setEditing(null); }}>
        <section className="product-modal">
          <div className="product-modal-head"><div><span className="eyebrow">SELLER STUDIO</span><h2>{editing.id ? 'Edit product' : 'Add a product'}</h2></div><button className="icon-button" aria-label="Close product form" onClick={() => setEditing(null)}><X size={20} /></button></div>
          <form className="product-form" onSubmit={saveProduct}>
            <label className="field-label">Product name<input name="name" defaultValue={editing.name || ''} placeholder="e.g. Handmade ceramic bowl" required /></label>
            <div className="form-row"><label className="field-label">Category<select name="category" defaultValue={editing.category || 'Home'}><option>Home</option><option>Accessories</option><option>Wellness</option></select></label><label className="field-label">Price (USD)<input name="price" type="number" step="0.01" min="0.01" defaultValue={editing.price || ''} required /></label></div>
            <div className="form-row"><label className="field-label">Color / finish<input name="color" defaultValue={editing.color || ''} placeholder="Natural oak" /></label><label className="field-label">Badge<input name="badge" defaultValue={editing.badge || ''} placeholder="New, bestseller..." /></label></div>
            <label className="field-label">Image URL<input name="image" defaultValue={editing.image || ''} placeholder="Unsplash photo ID or image URL" required /></label>
            <label className="field-label">Description<textarea name="description" rows="3" defaultValue={editing.description || ''} placeholder="Tell customers what makes this product special..." required /></label>
            <button type="submit" className="button button-dark save-product">{editing.id ? 'Save changes' : 'Add product'} <ArrowRight size={16} /></button>
          </form>
        </section>
      </div>}
    </div>
  );
}

function imageUrl(image, width = 700) {
  if (!image) return '';
  return image.startsWith('http') ? image : `https://images.unsplash.com/${image}?auto=format&fit=crop&w=${width}&q=80`;
}

function ProductCard({ product, index, onAdd }) {
  return <article className="product-card" style={{ '--card-index': index }}>
    <div className="product-image-wrap"><img src={imageUrl(product.image)} alt={product.name} loading="lazy" /><button className="favorite-product" aria-label={`Add ${product.name} to favorites`}><Heart size={17} /></button>{product.badge && <span className="product-badge">{product.badge}</span>}<button className="quick-add" onClick={onAdd}><Plus size={15} /> Add to bag</button></div>
    <div className="product-meta"><div><span className="product-category">{product.category}</span><h3>{product.name}</h3></div><strong>{money(product.price)}</strong></div>
    <div className="product-submeta"><span><i /> {product.color}</span><span className="product-rating">✳ <b>4.9</b> (24)</span></div>
  </article>;
}

function OrdersPage({ orders, successOrder, onShop }) {
  return <main className="content-page orders-page">
    <div className="page-kicker"><span className="eyebrow">YOUR COMMON GOODS</span><span>HOME&nbsp; / &nbsp;ORDERS</span></div>
    {successOrder && <div className="success-banner"><span className="success-icon"><Check size={21} /></span><div><span className="eyebrow">IT’S OFFICIAL</span><h2>Good choice. Order placed!</h2><p>Confirmation <strong>{successOrder.id}</strong> is on its way to {successOrder.email}.</p></div><button className="icon-button" aria-label="Dismiss confirmation" onClick={() => {}}><Check size={18} /></button></div>}
    <div className="orders-header"><div><span className="eyebrow">THE GOOD STUFF IS ON ITS WAY</span><h1>Your <em>orders.</em></h1><p>A little history of all the good things you've found here.</p></div><button className="button button-outline" onClick={onShop}>Keep exploring <ArrowRight size={15} /></button></div>
    {orders.length === 0 ? <div className="orders-empty"><div className="empty-order-icon"><PackageCheck size={27} /></div><h2>Nothing on its way just yet.</h2><p>When you find something you love, your orders will find a home here.</p><button className="button button-dark" onClick={onShop}>Find your first favorite <ArrowRight size={15} /></button></div> : <div className="order-list">{orders.map((order) => <article className="order-card" key={order.id}><div className="order-card-top"><div><span className="eyebrow">ORDER PLACED</span><strong>{new Date(order.date).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}</strong></div><div><span className="eyebrow">ORDER NUMBER</span><strong>{order.id}</strong></div><div><span className="eyebrow">TOTAL</span><strong>{money(order.total)}</strong></div><span className="order-status"><Check size={13} /> {order.status}</span></div><div className="order-card-body">{order.items.map((item, index) => <div className="ordered-product" key={`${item.id}-${index}`}><img src={imageUrl(item.image, 150)} alt="" /><div><strong>{item.name}</strong><span>Qty {item.quantity} · {money(item.price)} each</span></div></div>)}<div className="order-delivery"><Truck size={16} /><span>Order confirmed</span><span className="delivery-line" /><small>Thanks for choosing thoughtful goods.</small></div></div></article>)}</div>}
    <div className="orders-help"><CircleHelp size={16} /><span>Need a hand with an order?</span><button className="text-button">Get in touch <ArrowRight size={14} /></button></div>
  </main>;
}

function SellerPage({ products, onEdit, onDelete, onNew }) {
  return <main className="content-page seller-page">
    <div className="page-kicker"><span className="eyebrow">MAKER’S CORNER</span><span>HOME&nbsp; / &nbsp;SELLER STUDIO</span></div>
    <section className="seller-welcome"><div><span className="eyebrow"><StoreIcon size={14} /> YOUR LITTLE CORNER OF COMMON GOODS</span><h1>Seller <em>studio.</em></h1><p>Good things start with good makers. Keep your collection feeling fresh.</p></div><div className="seller-stats"><div><strong>{products.length.toString().padStart(2, '0')}</strong><span>Active products</span></div><div><strong>∞</strong><span>Room to make</span></div></div></section>
    <div className="seller-toolbar"><div><h2>Your products <span>{products.length}</span></h2><p>Manage your shop’s thoughtful finds.</p></div><button className="button button-dark" onClick={onNew}><Plus size={16} /> Add a product</button></div>
    <div className="seller-table-wrap"><table className="seller-table"><thead><tr><th>PRODUCT</th><th>CATEGORY</th><th>PRICE</th><th>STATUS</th><th aria-label="Actions" /></tr></thead><tbody>{products.map((product) => <tr key={product.id}><td><div className="seller-product"><img src={imageUrl(product.image, 120)} alt="" /><div><strong>{product.name}</strong><span>{product.color}</span></div></div></td><td><span className="category-tag">{product.category}</span></td><td><strong>{money(product.price)}</strong></td><td><span className="active-status"><i /> Active</span></td><td className="seller-actions"><button onClick={() => onEdit(product)}>Edit</button><button aria-label={`Delete ${product.name}`} onClick={() => onDelete(product.id)}><Trash2 size={15} /></button></td></tr>)}</tbody></table>{products.length === 0 && <div className="seller-empty"><PackageCheck size={26} /><h3>Your shelves are waiting.</h3><p>Add your first product to get started.</p></div>}</div>
    <div className="seller-note"><Sparkles size={16} /><span>Good to know</span><p>Your edits are saved in this browser, so your shop is ready whenever inspiration strikes.</p></div>
  </main>;
}

function Footer({ onShop }) {
  return <footer className="site-footer"><div className="footer-top"><div className="footer-brand"><button className="wordmark" onClick={onShop}>common<span>goods</span><i>.</i></button><p>Thoughtful things, for everyday.<br />A little more considered since 2021.</p><div className="social-links"><a href="#instagram" aria-label="Instagram">ig</a><a href="#pinterest" aria-label="Pinterest">p</a><a href="#tiktok" aria-label="TikTok">tk</a></div></div><div className="footer-links"><div><strong>GOOD THINGS</strong><a href="#shop-grid">Shop all</a><a href="#shop-grid">Home goods</a><a href="#shop-grid">Accessories</a><a href="#shop-grid">Wellness</a></div><div><strong>HERE TO HELP</strong><a href="#orders">Your orders</a><a href="#shipping">Shipping & returns</a><a href="#faq">FAQs</a><a href="mailto:hello@commongoods.example">Say hello</a></div><div><strong>OUR WAY OF THINGS</strong><a href="#story">Our story</a><a href="#makers">Our makers</a><a href="#materials">Materials matter</a><a href="#journal">The journal</a></div></div></div><div className="footer-bottom"><span>© 2025 Common Goods. Made with care.</span><span>Privacy&nbsp;&nbsp; · &nbsp;&nbsp;Terms&nbsp;&nbsp; · &nbsp;&nbsp;Shipping</span><span>GOOD THINGS, GOOD FEELING&nbsp; ✳</span></div></footer>;
}

export default Store;
