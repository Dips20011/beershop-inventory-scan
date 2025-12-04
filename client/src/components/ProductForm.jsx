import React, { useEffect, useState } from 'react';

export default function ProductForm({ product, onClose, onSave }) {
  const [form, setForm] = useState({
    id: null, name: '', brand: '', barcode: '', price: 0, quantity: 0, description: ''
  });

  useEffect(() => {
    if (product) setForm({ ...form, ...product });
    // eslint-disable-next-line
  }, [product]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: name === 'price' || name === 'quantity' ? Number(value) : value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name) return alert('Name required');
    onSave(form);
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded w-full max-w-xl">
        <h2 className="text-lg font-medium mb-3">{form.id ? 'Edit Product' : 'Add Product'}</h2>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div><label className="block text-sm">Name</label><input name="name" value={form.name} onChange={handleChange} className="w-full p-2 border rounded" /></div>
          <div><label className="block text-sm">Brand</label><input name="brand" value={form.brand} onChange={handleChange} className="w-full p-2 border rounded" /></div>
          <div><label className="block text-sm">Barcode</label><input name="barcode" value={form.barcode} onChange={handleChange} className="w-full p-2 border rounded" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-sm">Price</label><input type="number" step="0.01" name="price" value={form.price} onChange={handleChange} className="w-full p-2 border rounded" /></div>
            <div><label className="block text-sm">Quantity</label><input type="number" name="quantity" value={form.quantity} onChange={handleChange} className="w-full p-2 border rounded" /></div>
          </div>
          <div><label className="block text-sm">Description</label><textarea name="description" value={form.description} onChange={handleChange} className="w-full p-2 border rounded" /></div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="px-4 py-2 border rounded">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">Save</button>
          </div>
        </form>
      </div>
    </div>
  );
}
