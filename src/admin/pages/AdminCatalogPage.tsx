import React, { useState } from 'react';
import { Plus, Edit3, Trash2, Check, X } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { AdminCategory, AdminProduct } from '../types';
import { DataTable, StatusBadge, SubTabBar, ModalDialog, ImageUploadField, ColumnDef } from '../components/AdminUI';

export const AdminCatalogPage: React.FC = () => {
  const {
    products,
    setProducts,
    categories,
    setCategories,
    vendors,
    askConfirm,
    notify,
  } = useAdmin();

  const [tab, setTab] = useState<'products' | 'categories'>('products');
  const [catFilter, setCatFilter] = useState('All');

  // Product modal state
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(null);
  const [prodForm, setProdForm] = useState<Omit<AdminProduct, 'id'>>({
    name: '',
    description: '',
    category: 'electronics',
    subcategory: 'Smartphones',
    vendorId: vendors[0]?.id || 'VND10234',
    vendorName: vendors[0]?.businessName || 'Varahi Electronics Hub',
    price: 1999,
    discountPrice: 1499,
    variants: 'Standard',
    stock: 25,
    available: true,
    approvalStatus: 'Approved',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=400&q=80',
  });

  // Category modal state
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<AdminCategory | null>(null);
  const [catForm, setCatForm] = useState({
    name: '',
    description: '',
    image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=400&q=80',
    subcategoriesText: '',
  });
  const [newSubInput, setNewSubInput] = useState<Record<string, string>>({});

  const filteredProducts = products.filter(
    (p) => catFilter === 'All' || p.category === catFilter
  );

  const openAddProduct = () => {
    setEditingProduct(null);
    setProdForm({
      name: '',
      description: '',
      category: 'electronics',
      subcategory: 'Smartphones',
      vendorId: vendors[0]?.id || 'VND10234',
      vendorName: vendors[0]?.businessName || 'Varahi Electronics Hub',
      price: 1999,
      discountPrice: 1499,
      variants: 'Standard',
      stock: 20,
      available: true,
      approvalStatus: 'Approved',
      image: '',
    });
    setProductModalOpen(true);
  };

  const openEditProduct = (p: AdminProduct) => {
    setEditingProduct(p);
    setProdForm({ ...p });
    setProductModalOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const vendor = vendors.find((v) => v.id === prodForm.vendorId);
    const payload: AdminProduct = {
      ...prodForm,
      image:
        prodForm.image ||
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=400&q=80',
      id: editingProduct ? editingProduct.id : `prod-${Date.now()}`,
      vendorName: vendor?.businessName || prodForm.vendorName,
    };
    if (editingProduct) {
      setProducts((prev) => prev.map((p) => (p.id === editingProduct.id ? payload : p)));
      notify(`Updated product "${payload.name}"`);
    } else {
      setProducts((prev) => [payload, ...prev]);
      notify(`Added product "${payload.name}"`);
    }
    setProductModalOpen(false);
  };

  const productColumns: ColumnDef<AdminProduct>[] = [
    {
      key: 'name',
      header: 'Product',
      sortValue: (p) => p.name,
      render: (p) => (
        <div className="flex items-center gap-3 max-w-xs">
          <img src={p.image} alt={p.name} className="w-10 h-10 rounded-xl object-cover bg-slate-100 shrink-0" />
          <div className="min-w-0">
            <p className="font-bold text-slate-900 truncate">{p.name}</p>
            <p className="text-[11px] text-slate-500 truncate">{p.vendorName}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (p) => (
        <div className="text-xs">
          <p className="font-bold capitalize text-slate-800">{p.category}</p>
          <p className="text-slate-400">{p.subcategory}</p>
        </div>
      ),
    },
    {
      key: 'price',
      header: 'Price',
      sortValue: (p) => p.discountPrice,
      render: (p) => (
        <div className="text-xs tabular-nums">
          <p className="font-extrabold text-slate-900">₹{p.discountPrice.toLocaleString('en-IN')}</p>
          <p className="text-slate-400 line-through">₹{p.price.toLocaleString('en-IN')}</p>
        </div>
      ),
    },
    {
      key: 'stock',
      header: 'Stock',
      sortValue: (p) => p.stock,
      render: (p) => (
        <span className={`text-xs font-bold ${p.stock < 10 ? 'text-amber-700' : 'text-emerald-700'}`}>
          {p.stock} units
        </span>
      ),
    },
    {
      key: 'approval',
      header: 'Approval',
      render: (p) => <StatusBadge status={p.approvalStatus} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (p) => (
        <div className="flex items-center gap-1.5">
          {p.approvalStatus === 'Pending' && (
            <>
              <button
                type="button"
                onClick={() => {
                  setProducts((prev) =>
                    prev.map((x) => (x.id === p.id ? { ...x, approvalStatus: 'Approved' } : x))
                  );
                  notify(`Approved "${p.name}"`);
                }}
                className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700"
                title="Approve product"
              >
                <Check className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setProducts((prev) =>
                    prev.map((x) => (x.id === p.id ? { ...x, approvalStatus: 'Rejected' } : x))
                  );
                  notify(`Rejected "${p.name}"`, 'info');
                }}
                className="p-1.5 rounded-lg bg-rose-50 text-rose-600"
                title="Reject product"
              >
                <X className="w-4 h-4" />
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => openEditProduct(p)}
            className="p-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() =>
              askConfirm({
                title: 'Delete Product?',
                message: `Remove "${p.name}" permanently from catalog?`,
                tone: 'danger',
                onConfirm: () => {
                  setProducts((prev) => prev.filter((x) => x.id !== p.id));
                  notify(`Deleted "${p.name}"`, 'info');
                },
              })
            }
            className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const subs = catForm.subcategoriesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const fallbackCatImage =
      'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=400&q=80';
    if (editingCat) {
      setCategories((prev) =>
        prev.map((c) =>
          c.id === editingCat.id
            ? {
                ...c,
                name: catForm.name,
                description: catForm.description,
                image: catForm.image || fallbackCatImage,
                subcategories: subs,
              }
            : c
        )
      );
      notify(`Updated category "${catForm.name}"`);
    } else {
      setCategories((prev) => [
        ...prev,
        {
          id: `CAT-${Date.now()}`,
          slug: catForm.name.toLowerCase().replace(/\s+/g, '-'),
          name: catForm.name,
          description: catForm.description,
          image: catForm.image || fallbackCatImage,
          status: 'Enabled',
          subcategories: subs,
          productCount: 0,
        },
      ]);
      notify(`Created category "${catForm.name}"`);
    }
    setCatModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Catalog &amp; Category Management</h1>
          <p className="text-sm text-slate-500">
            Manage marketplace categories, subcategories, product inventory, variants, and approvals
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (tab === 'products') openAddProduct();
            else {
              setEditingCat(null);
              setCatForm({
                name: '',
                description: '',
                image: '',
                subcategoriesText: '',
              });
              setCatModalOpen(true);
            }
          }}
          className="inline-flex items-center gap-1.5 bg-brand-700 hover:bg-brand-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow"
        >
          <Plus className="w-4 h-4" />
          {tab === 'products' ? 'Add Product' : 'Add Category'}
        </button>
      </div>

      <SubTabBar
        activeTab={tab}
        onChange={(id) => setTab(id as typeof tab)}
        tabs={[
          { id: 'products', label: 'Products', count: products.length },
          { id: 'categories', label: 'Categories & Subcategories', count: categories.length },
        ]}
      />

      {tab === 'products' ? (
        <DataTable
          data={filteredProducts}
          columns={productColumns}
          searchPlaceholder="Search products or vendors..."
          searchFilter={(p, q) =>
            p.name.toLowerCase().includes(q) ||
            p.vendorName.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q)
          }
          toolbarExtra={
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold bg-slate-50 outline-none"
            >
              <option value="All">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {categories.map((cat) => (
            <div key={cat.id} className="bg-white rounded-2xl border border-slate-100 p-5 shadow-card space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-14 h-14 rounded-2xl object-cover bg-slate-100 shrink-0"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-extrabold text-slate-900">{cat.name}</h3>
                      <StatusBadge status={cat.status} />
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{cat.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCat(cat);
                      setCatForm({
                        name: cat.name,
                        description: cat.description,
                        image: cat.image,
                        subcategoriesText: cat.subcategories.join(', '),
                      });
                      setCatModalOpen(true);
                    }}
                    className="p-1.5 rounded-lg bg-slate-100 text-slate-700"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      askConfirm({
                        title: 'Delete Category?',
                        message: `Delete "${cat.name}" and its subcategories?`,
                        tone: 'danger',
                        onConfirm: () => {
                          setCategories((prev) => prev.filter((c) => c.id !== cat.id));
                          notify(`Deleted category "${cat.name}"`, 'info');
                        },
                      })
                    }
                    className="p-1.5 rounded-lg bg-rose-50 text-rose-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div>
                <p className="text-[11px] font-bold uppercase text-slate-400 mb-2">
                  Subcategories ({cat.subcategories.length})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {cat.subcategories.map((sub) => (
                    <span
                      key={sub}
                      className="inline-flex items-center gap-1 bg-brand-50 text-brand-800 text-xs font-semibold px-2.5 py-1 rounded-lg"
                    >
                      {sub}
                      <button
                        type="button"
                        onClick={() => {
                          setCategories((prev) =>
                            prev.map((c) =>
                              c.id === cat.id
                                ? { ...c, subcategories: c.subcategories.filter((s) => s !== sub) }
                                : c
                            )
                          );
                          notify(`Removed subcategory "${sub}"`, 'info');
                        }}
                        className="text-brand-600 hover:text-rose-600"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const val = (newSubInput[cat.id] || '').trim();
                    if (!val) return;
                    setCategories((prev) =>
                      prev.map((c) =>
                        c.id === cat.id ? { ...c, subcategories: [...c.subcategories, val] } : c
                      )
                    );
                    setNewSubInput({ ...newSubInput, [cat.id]: '' });
                    notify(`Added subcategory "${val}"`);
                  }}
                  className="flex gap-1.5 flex-1"
                >
                  <input
                    value={newSubInput[cat.id] || ''}
                    onChange={(e) => setNewSubInput({ ...newSubInput, [cat.id]: e.target.value })}
                    placeholder="New subcategory..."
                    className="flex-1 border border-slate-200 rounded-lg px-2.5 py-1 text-xs outline-none"
                  />
                  <button
                    type="submit"
                    className="bg-brand-50 hover:bg-brand-100 text-brand-800 text-xs font-bold px-2.5 py-1 rounded-lg"
                  >
                    + Add
                  </button>
                </form>
                <button
                  type="button"
                  onClick={() => {
                    const next = cat.status === 'Enabled' ? 'Disabled' : 'Enabled';
                    setCategories((prev) =>
                      prev.map((c) => (c.id === cat.id ? { ...c, status: next } : c))
                    );
                    notify(`${cat.name} ${next.toLowerCase()}`);
                  }}
                  className="text-xs font-bold text-brand-700 px-3 py-1 rounded-lg border border-brand-200"
                >
                  {cat.status === 'Enabled' ? 'Disable' : 'Enable'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Product Modal */}
      <ModalDialog
        open={productModalOpen}
        onClose={() => setProductModalOpen(false)}
        title={editingProduct ? 'Edit Product' : 'Add New Product'}
      >
        <form onSubmit={handleSaveProduct} className="space-y-3 text-sm">
          <input
            required
            placeholder="Product Name"
            value={prodForm.name}
            onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
            className="w-full border border-slate-200 rounded-xl px-3.5 py-2 outline-none"
          />
          <textarea
            rows={2}
            placeholder="Product Description"
            value={prodForm.description}
            onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
            className="w-full border border-slate-200 rounded-xl px-3.5 py-2 outline-none"
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={prodForm.category}
              onChange={(e) => setProdForm({ ...prodForm, category: e.target.value })}
              className="border border-slate-200 rounded-xl px-3 py-2 bg-slate-50"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>{c.name}</option>
              ))}
            </select>
            <select
              value={prodForm.vendorId}
              onChange={(e) => setProdForm({ ...prodForm, vendorId: e.target.value })}
              className="border border-slate-200 rounded-xl px-3 py-2 bg-slate-50"
            >
              {vendors.map((v) => (
                <option key={v.id} value={v.id}>{v.businessName}</option>
              ))}
            </select>
            <input
              type="number"
              required
              placeholder="MRP Price"
              value={prodForm.price}
              onChange={(e) => setProdForm({ ...prodForm, price: Number(e.target.value) })}
              className="border border-slate-200 rounded-xl px-3 py-2"
            />
            <input
              type="number"
              required
              placeholder="Discount Price"
              value={prodForm.discountPrice}
              onChange={(e) => setProdForm({ ...prodForm, discountPrice: Number(e.target.value) })}
              className="border border-slate-200 rounded-xl px-3 py-2"
            />
            <input
              type="number"
              required
              placeholder="Stock Qty"
              value={prodForm.stock}
              onChange={(e) => setProdForm({ ...prodForm, stock: Number(e.target.value) })}
              className="border border-slate-200 rounded-xl px-3 py-2"
            />
            <input
              placeholder="Variants (e.g. 128GB, 256GB)"
              value={prodForm.variants}
              onChange={(e) => setProdForm({ ...prodForm, variants: e.target.value })}
              className="border border-slate-200 rounded-xl px-3 py-2"
            />
          </div>
          <ImageUploadField
            label="Product Image"
            value={prodForm.image}
            onChange={(image) => setProdForm({ ...prodForm, image })}
          />
          <button type="submit" className="w-full bg-brand-700 text-white font-bold py-2.5 rounded-xl">
            {editingProduct ? 'Save Product' : 'Create Product'}
          </button>
        </form>
      </ModalDialog>

      {/* Add/Edit Category Modal */}
      <ModalDialog
        open={catModalOpen}
        onClose={() => setCatModalOpen(false)}
        title={editingCat ? 'Edit Category' : 'Add New Category'}
      >
        <form onSubmit={handleSaveCategory} className="space-y-3 text-sm">
          <input
            required
            placeholder="Category Name"
            value={catForm.name}
            onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
            className="w-full border border-slate-200 rounded-xl px-3.5 py-2"
          />
          <textarea
            rows={2}
            placeholder="Category Description"
            value={catForm.description}
            onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
            className="w-full border border-slate-200 rounded-xl px-3.5 py-2"
          />
          <ImageUploadField
            label="Category Image / Icon"
            value={catForm.image}
            onChange={(image) => setCatForm({ ...catForm, image })}
          />
          <input
            placeholder="Subcategories (comma-separated)"
            value={catForm.subcategoriesText}
            onChange={(e) => setCatForm({ ...catForm, subcategoriesText: e.target.value })}
            className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-xs"
          />
          <button type="submit" className="w-full bg-brand-700 text-white font-bold py-2.5 rounded-xl">
            Save Category
          </button>
        </form>
      </ModalDialog>
    </div>
  );
};
