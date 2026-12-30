import { useEffect, useMemo, useState } from 'react';
import { Search, ShoppingBag, Menu, X, ArrowRight, Heart, Instagram, Plus, Minus, Trash2, ChevronLeft } from 'lucide-react';

const API = 'http://localhost:5000/api';
const money = (value) => `${Number(value).toLocaleString('fr-FR')} DA`;

const fallbackProducts = [
  { id: 1, name: 'Luna Gold Necklace', price: 8900, image: 'https://images.unsplash.com/photo-1740750047180-934643ebdf21?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D', description: 'A delicate gold necklace made for everyday elegance.', category: 'Necklaces' },
  { id: 2, name: 'Pearl Drop Earrings', price: 6200, image: 'https://images.unsplash.com/photo-1590166223826-12dee1677420?q=80&w=689&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D', description: 'Soft luminous pearls with a modern silhouette.', category: 'Earrings' },
  { id: 3, name: ' Sculpted Gold Ring', price: 5400, image: 'https://images.unsplash.com/photo-1686538246844-f3ca82434d95?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D', description: 'A sculptural ring with a timeless golden finish.', category: 'Rings' },
  { id: 4, name: 'Golden Hour Bracelet', price: 7600, image: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=900&q=85', description: 'A refined bracelet to stack or wear on its own.', category: 'Bracelets' }
];

export default function App() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(['All', 'Necklaces', 'Earrings', 'Rings', 'Bracelets']);
  const [adminCategories, setAdminCategories] = useState([]);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState('home');
  const [selected, setSelected] = useState(null);
  const [cart, setCart] = useState([]);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', price: '', image: '', description: '', category_id: '' });
  const [checkout, setCheckout] = useState({ customer_name: '', phone: '', address: '' });

  const loadProducts = async () => {
    try {
      const params = new URLSearchParams();
      if (category !== 'All') params.set('category', category);
      if (search.trim()) params.set('search', search.trim());
      const response = await fetch(`${API}/products?${params}`);
      if (!response.ok) throw new Error();
      setProducts(await response.json());
    } catch {
      setProducts(fallbackProducts.filter(p => (category === 'All' || p.category === category) && p.name.toLowerCase().includes(search.toLowerCase())));
    }
  };

  useEffect(() => { loadProducts(); }, [category, search]);
  useEffect(() => {
    fetch(`${API}/categories`)
      .then(r => { if (!r.ok) throw new Error('Could not load categories'); return r.json(); })
      .then(data => {
        setAdminCategories(data);
        setCategories(['All', ...data.map(c => c.name)]);
        if (data.length) setForm(current => ({ ...current, category_id: data[0].id }));
      }).catch(console.error);
  }, []);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
  const featured = products.slice(0, 4);

  const addToCart = (product) => {
    setCart(current => {
      const exists = current.find(item => item.id === product.id);
      return exists ? current.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item) : [...current, { ...product, quantity: 1 }];
    });
    setNotice('Added to your bag');
    setTimeout(() => setNotice(''), 2200);
  };
  const updateQuantity = (id, delta) => setCart(items => items.map(item => item.id === id ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item));
  const removeFromCart = (id) => setCart(items => items.filter(item => item.id !== id));
  const openProduct = (product) => { setSelected(product); setPage('detail'); window.scrollTo(0, 0); };
  const go = (next) => { setPage(next); setMobileMenu(false); window.scrollTo(0, 0); };

  const submitOrder = async (event) => {
    event.preventDefault();
    try {
      const response = await fetch(`${API}/orders`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...checkout, items: cart.map(item => ({ product_id: item.id, quantity: item.quantity })) })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message);
      setCart([]);
      setNotice(`Thank you! Order #${result.order_id} has been saved.`);
      go('home');
    } catch (error) {
      setNotice(`Checkout error: ${error.message}. Is the API and database running?`);
    }
    setTimeout(() => setNotice(''), 5000);
  };

  const saveProduct = async (event) => {
    event.preventDefault();
    const payload = { ...form, price: Number(form.price), category_id: Number(form.category_id) };
    try {
      const response = await fetch(`${API}/products${editing ? `/${editing}` : ''}`, {
        method: editing ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error('API rejected the product. Check required fields and database.');
      setNotice(editing ? 'Product updated.' : 'Product created.');
      setEditing(null);
      setForm({ name: '', price: '', image: '', description: '', category_id: adminCategories[0]?.id ?? '' });
      await loadProducts();
    } catch (error) { setNotice(`${error.message} (demo fallback is read-only)`); }
    setTimeout(() => setNotice(''), 3500);
  };

  const deleteProduct = async (id) => {
    if (!confirm('Delete this product?')) return;
    try {
      const response = await fetch(`${API}/products/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error();
      await loadProducts();
      setNotice('Product deleted.');
    } catch { setNotice('Could not delete. Make sure the backend is running.'); }
    setTimeout(() => setNotice(''), 3000);
  };

  const editProduct = (product) => {
    setEditing(product.id);
    setForm({ name: product.name, price: product.price, image: product.image, description: product.description || '', category_id: product.category_id ?? '' });
    window.scrollTo(0, 0);
  };

  const ProductCard = ({ product }) => (
    <article className="product-card">
      <button className="product-image" onClick={() => openProduct(product)} aria-label={`View ${product.name}`}>
        <img src={product.image} alt={product.name} loading="lazy" />
        <span className="quick-add" onClick={(e) => { e.stopPropagation(); addToCart(product); }}>Add to bag <Plus size={14}/></span>
      </button>
      <div className="product-info"><button className="product-name" onClick={() => openProduct(product)}>{product.name}</button><span>{money(product.price)}</span></div>
      <small>{product.category || 'VELORA essentials'}</small>
    </article>
  );

  return (
    <>
      <div className="announcement">A little luxury, made for every day <span>✦</span> Complimentary gift wrapping</div>
      <header className="header">
        <button className="mobile-toggle" onClick={() => setMobileMenu(!mobileMenu)}>{mobileMenu ? <X/> : <Menu/>}</button>
        <nav className={`nav-left ${mobileMenu ? 'open' : ''}`}>
          <button onClick={() => go('home')}>Home</button><button onClick={() => { go('home'); document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' }); }}>Shop</button>
        </nav>
        <button className="logo" onClick={() => go('home')}>VELORA<span>JEWELLERY</span></button>
        <div className="header-actions"><button aria-label="Search" onClick={() => { go('home'); document.getElementById('search')?.focus(); }}><Search size={19}/></button><button aria-label="Shopping bag" onClick={() => go('cart')} className="bag"><ShoppingBag size={19}/><span>{cartCount}</span></button></div>
      </header>

      {notice && <div className="toast">{notice}</div>}

      {page === 'home' && <>
        <section className="hero">
          <div className="hero-copy"><span className="eyebrow">THE ART OF EVERYDAY ELEGANCE</span><h1>Pieces to keep. <em>Moments to cherish.</em></h1><p>Jewellery that feels like you. Thoughtfully chosen, beautifully timeless, made to shine with every version of yourself.</p><button className="button dark" onClick={() => document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' })}>Discover the collection <ArrowRight size={16}/></button></div>
          <div className="hero-image"><img src="https://images.unsplash.com/photo-1603974372039-adc49044b6bd?q=80&w=734&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D" alt="Elegant gold jewellery on a warm neutral background"/><div className="image-note">A golden kind of everyday <span>VELORA · 01</span></div></div>
        </section>

        <section className="intro-strip"><span>DELICATE BY DESIGN</span><p>Little treasures, big feelings.</p><span>GOLD · PEARLS · YOU</span></section>

        <section className="category-editorial">
          <button className="editorial-tile tile-one" onClick={() => { setCategory('Necklaces'); document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' }); }}><img src="https://images.unsplash.com/photo-1740750047180-934643ebdf21?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D" alt="Gold necklace"/><span>01 / THE NECKLACE EDIT</span><h2>Layer your story.</h2><u>Explore necklaces ↗</u></button>
          <button className="editorial-tile tile-two" onClick={() => { setCategory('Earrings'); document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' }); }}><img src="https://images.unsplash.com/photo-1590166223826-12dee1677420?q=80&w=689&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D" alt="Pearl earrings"/><span>02 / THE LITTLE DETAILS</span><h2>Made to catch light.</h2><u>Explore earrings ↗</u></button>
        </section>

        <section className="shop-section" id="shop"><div className="section-heading"><div><span className="eyebrow">A FEW FAVORITES</span><h2>Find your <em>forever piece.</em></h2></div><span className="count-label">{products.length} pieces</span></div>
          <div className="shop-tools"><div className="filters">{categories.map(cat => <button key={cat} className={category === cat ? 'active' : ''} onClick={() => setCategory(cat)}>{cat}</button>)}</div><label className="searchbox"><Search size={16}/><input id="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search jewellery"/></label></div>
          <div className="product-grid">{products.map(product => <ProductCard key={product.id} product={product}/>)}{products.length === 0 && <p className="empty">No pieces found. Try another search.</p>}</div>
        </section>

        

        
      </>}

      {page === 'detail' && selected && <section className="detail-page"><button className="back-link" onClick={() => go('home')}><ChevronLeft size={16}/> Back to collection</button><div className="detail-layout"><div className="detail-image"><img src={selected.image} alt={selected.name}/></div><div className="detail-copy"><span className="eyebrow">{selected.category || 'VELORA ESSENTIALS'}</span><h1>{selected.name}</h1><div className="detail-price">{money(selected.price)}</div><p>{selected.description || 'A timeless piece designed to bring a little glow to your everyday. Wear it your way, treasure it always.'}</p><div className="detail-divider"/><p className="detail-small">Made to be loved. Thoughtfully selected with a timeless finish and an effortless feel.</p><button className="button dark full" onClick={() => addToCart(selected)}>Add to bag <ShoppingBag size={17}/></button><div className="perks"><span>♡ Thoughtful gift wrapping</span><span>✧ A little luxury, always</span></div></div></div></section>}

      {page === 'cart' && <section className="cart-page"><span className="eyebrow">YOUR LITTLE TREASURES</span><h1>Your <em>shopping bag.</em></h1>{cart.length === 0 ? <div className="empty-cart"><p>Your bag is waiting for something beautiful.</p><button className="button dark" onClick={() => go('home')}>Explore the collection <ArrowRight size={16}/></button></div> : <div className="cart-layout"><div className="cart-items">{cart.map(item => <div className="cart-item" key={item.id}><img src={item.image} alt={item.name}/><div className="cart-item-info"><h3>{item.name}</h3><span>{money(item.price)}</span><div className="quantity"><button onClick={() => updateQuantity(item.id, -1)}><Minus size={13}/></button><span>{item.quantity}</span><button onClick={() => updateQuantity(item.id, 1)}><Plus size={13}/></button></div></div><button className="remove" onClick={() => removeFromCart(item.id)} aria-label="Remove item"><Trash2 size={17}/></button></div>)}</div><div className="checkout-card"><h2>Order summary</h2><div className="summary-row"><span>Subtotal</span><span>{money(cartTotal)}</span></div><div className="summary-row"><span>Delivery</span><span>Calculated later</span></div><div className="summary-total"><span>Total</span><strong>{money(cartTotal)}</strong></div><form className="checkout-form" onSubmit={submitOrder}><label>Full name<input required value={checkout.customer_name} onChange={e => setCheckout({...checkout, customer_name: e.target.value})}/></label><label>Phone number<input required value={checkout.phone} onChange={e => setCheckout({...checkout, phone: e.target.value})}/></label><label>Delivery address<textarea required value={checkout.address} onChange={e => setCheckout({...checkout, address: e.target.value})}/></label><button className="button dark full">Place my order <ArrowRight size={16}/></button></form><small>No payment required for this demo.</small></div></div>}</section>}

      {page === 'admin' && <section className="admin-page"><span className="eyebrow">VELORA / STORE MANAGEMENT</span><h1>Product <em>atelier.</em></h1><p className="admin-note">Add, edit or remove pieces from your shop. Changes are saved in PostgreSQL when the API is running.</p><form className="admin-form" onSubmit={saveProduct}><h2>{editing ? 'Edit a piece' : 'Add a new piece'}</h2><label>Product name<input required value={form.name} onChange={e => setForm({...form, name:e.target.value})}/></label><label>Price (DA)<input required type="number" min="0" value={form.price} onChange={e => setForm({...form, price:e.target.value})}/></label><label>Image URL<input required value={form.image} onChange={e => setForm({...form, image:e.target.value})}/></label><label>Category<select required value={form.category_id} onChange={e => setForm({...form, category_id:e.target.value})}>{adminCategories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label>Description<textarea value={form.description} onChange={e => setForm({...form, description:e.target.value})}/></label><div className="admin-buttons"><button className="button dark">{editing ? 'Save changes' : 'Add product'}</button>{editing && <button type="button" className="button outline" onClick={() => { setEditing(null); setForm({ name:'',price:'',image:'',description:'',category_id:adminCategories[0]?.id ?? '' }); }}>Cancel</button>}</div></form><h2 className="admin-list-title">Your products</h2><div className="admin-list">{products.map(p => <div key={p.id}><img src={p.image} alt=""/><span>{p.name}</span><strong>{money(p.price)}</strong><button onClick={() => editProduct(p)}>Edit</button><button className="danger" onClick={() => deleteProduct(p.id)}>Delete</button></div>)}</div></section>}

      <footer className="footer"><div className="footer-main"><div><button className="logo footer-logo" onClick={() => go('home')}>VELORA<span>JEWELLERY</span></button><p>Jewellery for the moments<br/>that matter. And all the ones in between.</p><div className="social"><Instagram size={17}/><Heart size={17}/></div></div><div className="footer-links"><span>EXPLORE</span><button onClick={() => go('home')}>Home</button><button onClick={() => go('home')}>The collection</button><button onClick={() => go('cart')}>Your shopping bag</button><button onClick={() => go('admin')}>Store admin ↗</button></div><div className="footer-links"><span>THE VELORA NOTE</span><p>Thoughtful pieces.<br/>Timeless little treasures.</p><small>Made with love, for you.</small></div></div><div className="footer-bottom"><span>© 2026 VELORA Jewellery</span><span>Designed with a little love & a lot of gold</span></div></footer>
    </>
  );
}
