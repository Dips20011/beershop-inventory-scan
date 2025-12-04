import React, { useEffect, useState } from 'react';
import API from './api';
import Scanner from './components/Scanner';
import ProductForm from './components/ProductForm';

function App() {
  const [products, setProducts] = useState([]);
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const fetchProducts = async (query = '') => {
    try {
      const res = await API.get('/products', { params: { q: query } });
      setProducts(res.data);
    } catch (err) {
      console.error(err);
      alert('Failed to load products');
    }
  };

  useEffect(() => { fetchProducts(); }, []);

  const handleScan = async (code) => {
    // Called when scanner reads a barcode
    try {
      const res = await API.get(`/products/barcode/${encodeURIComponent(code)}`);
      const product = res.data;
      // decrement quantity by 1 (sale); you can change behavior
      const updated = await API.post(`/products/adjust/${product.id}`, { delta: -1 });
      // refresh list and show small toast/alert
      fetchProducts(q);
      alert(`${product.name} scanned — qty updated to ${updated.data.quantity}`);
    } catch (err) {
      // not found: ask to create new product
      if (err.response && err.response.status === 404) {
        if (confirm(`Barcode ${code} not found. Create new product with this barcode?`)) {
          setSelected({ barcode: code, name: '', brand: '', price: 0, quantity: 1 });
          setShowForm(true);
        }
      } else {
        console.error(err);
        alert('Scan handling failed');
      }
    }
  };

  const handleCreateOrUpdate = async (product) => {
    try {
      if (product.id) {
        await API.put(`/products/${product.id}`, product);
      } else {
        await API.post('/products', product);
      }
      setShowForm(false);
      setSelected(null);
      fetchProducts(q);
    } catch (err) {
      console.error(err);
      alert('Save failed: ' + (err?.response?.data?.error || err.message));
    }
  };

  const adjustQty = async (id, delta) => {
    try {
      await API.post(`/products/adjust/${id}`, { delta });
      fetchProducts(q);
    } catch (err) {
      console.error(err);
      alert('Adjust failed');
    }
  };

  const deleteProduct = async (id) => {
    if (!confirm('Delete product?')) return;
    try {
      await API.delete(`/products/${id}`);
      fetchProducts(q);
    } catch (err) {
      console.error(err);
      alert('Delete failed');
    }
  };

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-6xl mx-auto bg-white p-6 rounded-2xl shadow">
        <header className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">BeerShop Inventory</h1>
          <div>
            <button
              onClick={() => { setSelected({ name:'', brand:'', barcode:'', price:0, quantity:0 }); setShowForm(true); }}
              className="px-4 py-2 bg-blue-600 text-white rounded-md"
            >
              + Add Product
            </button>
          </div>
        </header>

        <section className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3 mb-3">
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, brand or barcode"
                className="flex-1 p-2 border rounded" />
              <button onClick={() => fetchProducts(q)} className="px-3 py-2 bg-slate-700 text-white rounded">Search</button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full table-auto border-collapse">
                <thead>
                  <tr className="text-left bg-slate-100">
                    <th className="p-2">Name</th>
                    <th>Brand</th>
                    <th>Barcode</th>
                    <th>Price</th>
                    <th>Qty</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map(p => (
                    <tr key={p.id} className="border-b">
                      <td className="p-2">{p.name}</td>
                      <td>{p.brand}</td>
                      <td>{p.barcode}</td>
                      <td>₹{Number(p.price).toFixed(2)}</td>
                      <td>{p.quantity}</td>
                      <td className="text-right">
                        <button onClick={() => { setSelected(p); setShowForm(true); }} className="px-2 py-1 mr-2 bg-yellow-400 rounded">Edit</button>
                        <button onClick={() => adjustQty(p.id, -1)} className="px-2 py-1 mr-2 bg-red-500 text-white rounded">-</button>
                        <button onClick={() => adjustQty(p.id, +1)} className="px-2 py-1 mr-2 bg-green-500 text-white rounded">+</button>
                        <button onClick={() => deleteProduct(p.id)} className="px-2 py-1 bg-gray-300 rounded">Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <aside>
            <div className="bg-slate-50 p-4 rounded">
              <h3 className="font-medium mb-2">Scanner</h3>
              <p className="text-sm mb-2">Use camera scanning (mobile/desktop with camera). If you have a USB barcode scanner, focus the page and scan — it will act like keyboard input.</p>
              <Scanner onDetected={handleScan} />
              <div className="mt-3">
                <p className="text-sm text-slate-600">Tip: scanning will decrement qty by 1 (sale). You can change behavior in <code>App.jsx</code>.</p>
              </div>
            </div>
          </aside>
        </section>
      </div>

      {showForm && (
        <ProductForm product={selected} onClose={() => { setShowForm(false); setSelected(null); }} onSave={handleCreateOrUpdate} />
      )}
    </div>
  );
}

export default App;
