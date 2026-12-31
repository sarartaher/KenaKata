"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Copy, Check, Upload } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { API_URL } from "@/lib/api";

export default function DashboardPage() {
  const { data: session, isPending } = authClient.useSession();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);

  // Add product form
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [newStock, setNewStock] = useState("");
  const [newImage, setNewImage] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [savingNew, setSavingNew] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Inline row editing
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editStock, setEditStock] = useState("");
  const [editImage, setEditImage] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  async function loadProducts() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_URL}/products`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Could not load products.");
        return;
      }
      setProducts(Array.isArray(data) ? data : []);
    } catch {
      setError("Server unreachable.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  async function getJwtToken() {
    const { data, error: tokenError } = await authClient.token();
    if (tokenError || !data?.token) {
      setNotice("Please sign in again.");
      return null;
    }
    return data.token;
  }

  async function handleCopyToken() {
    const token = await getJwtToken();
    if (!token) return;
    try {
      await navigator.clipboard.writeText(token);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setNotice("Could not copy token.");
    }
  }

  async function handleImageUpload(e, onSuccess) {
    const file = e.target.files?.[0];
    if (!file) return;

    setNotice("");
    setUploadingImage(true);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || !data.url) {
        setNotice(data.error || "Image upload failed.");
        return;
      }

      onSuccess(data.url);
      setNotice("Image uploaded.");
    } catch {
      setNotice("Network error while uploading image.");
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  }

  async function handleAddProduct(e) {
    e.preventDefault();
    setNotice("");

    const token = await getJwtToken();
    if (!token) return;

    setSavingNew(true);
    try {
      const res = await fetch(`${API_URL}/products`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: newName.trim(),
          category: newCategory.trim(),
          price: Number(newPrice),
          stock: Number(newStock),
          image: newImage.trim(),
          description: newDescription.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setNotice(data.message || "Could not add product.");
        return;
      }

      setNewName("");
      setNewCategory("");
      setNewPrice("");
      setNewStock("");
      setNewImage("");
      setNewDescription("");
      setShowAddForm(false);
      setNotice("Product added.");
      loadProducts();
    } catch {
      setNotice("Network error.");
    } finally {
      setSavingNew(false);
    }
  }

  function openEdit(product) {
    if (editingId === product._id) {
      setEditingId(null);
      return;
    }
    setEditingId(product._id);
    setEditName(product.name || "");
    setEditCategory(product.category || "");
    setEditPrice(product.price !== undefined ? String(product.price) : "");
    setEditStock(product.stock !== undefined ? String(product.stock) : "");
    setEditImage(product.image || "");
    setEditDescription(product.description || "");
    setNotice("");
  }

  async function handleSaveEdit(e, id) {
    e.preventDefault();
    setNotice("");

    const token = await getJwtToken();
    if (!token) return;

    setSavingEdit(true);
    try {
      const res = await fetch(`${API_URL}/products/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: editName.trim(),
          category: editCategory.trim(),
          price: Number(editPrice),
          stock: Number(editStock),
          image: editImage.trim(),
          description: editDescription.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setNotice(data.message || "Could not update product.");
        return;
      }

      setEditingId(null);
      setNotice("Changes saved.");
      loadProducts();
    } catch {
      setNotice("Network error.");
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleDelete(id) {
    setNotice("");

    const token = await getJwtToken();
    if (!token) return;

    try {
      const res = await fetch(`${API_URL}/products/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      if (!res.ok) {
        setNotice(data.message || "Could not delete product.");
        return;
      }

      setEditingId(null);
      setNotice("Product deleted.");
      loadProducts();
    } catch {
      setNotice("Network error.");
    }
  }

  if (isPending) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="h-8 w-48 animate-pulse rounded bg-muted" />
      </main>
    );
  }

  if (!session?.user) {
    return (
      <main className="mx-auto max-w-md px-4 py-20 text-center sm:px-6">
        <div className="rounded-xl border border-border bg-card p-8">
          <h1 className="text-xl font-semibold text-foreground">
            Sign in required
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Sign in to add, edit, or delete products.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/sign-in"
              className="inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              Sign in
            </Link>
            <Link
              href="/sign-up"
              className="inline-flex h-10 items-center rounded-md border border-input bg-background px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              Create account
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-14">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Manage products
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {session.user.email} ({session.user.role || "user"})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleCopyToken}
            className="inline-flex h-10 items-center gap-1.5 rounded-md border border-input bg-background px-3.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? "Copied" : "Copy token"}
          </button>
          <button
            type="button"
            aria-expanded={showAddForm}
            onClick={() => setShowAddForm(!showAddForm)}
            className="inline-flex h-10 items-center gap-1.5 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            {showAddForm ? "Close form" : "Add product"}
          </button>
        </div>
      </div>

      {notice && (
        <p
          role="status"
          className="mb-6 rounded-lg border border-border bg-muted px-4 py-3 text-sm text-foreground"
        >
          {notice}
        </p>
      )}

      {showAddForm && (
        <form
          onSubmit={handleAddProduct}
          className="mb-8 space-y-4 rounded-xl border border-border bg-card p-6"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="add-name" className="mb-1.5 block text-sm font-medium text-foreground">
                Name
              </label>
              <input
                id="add-name"
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
              />
            </div>
            <div>
              <label htmlFor="add-category" className="mb-1.5 block text-sm font-medium text-foreground">
                Category
              </label>
              <input
                id="add-category"
                type="text"
                required
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
              />
            </div>
            <div>
              <label htmlFor="add-price" className="mb-1.5 block text-sm font-medium text-foreground">
                Price
              </label>
              <input
                id="add-price"
                type="number"
                required
                min="0"
                step="any"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm tabular-nums text-foreground"
              />
            </div>
            <div>
              <label htmlFor="add-stock" className="mb-1.5 block text-sm font-medium text-foreground">
                Stock
              </label>
              <input
                id="add-stock"
                type="number"
                required
                min="0"
                value={newStock}
                onChange={(e) => setNewStock(e.target.value)}
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm tabular-nums text-foreground"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="add-image" className="mb-1.5 block text-sm font-medium text-foreground">
                Image
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="add-image"
                  type="text"
                  placeholder="Paste URL or upload"
                  value={newImage}
                  onChange={(e) => setNewImage(e.target.value)}
                  className="h-10 flex-1 rounded-md border border-input bg-background px-3 text-sm text-foreground"
                />
                <label className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-md border border-input bg-background px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted">
                  <Upload className="h-4 w-4" />
                  <span>{uploadingImage ? "Uploading..." : "Upload"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingImage}
                    onChange={(e) => handleImageUpload(e, setNewImage)}
                    className="sr-only"
                  />
                </label>
              </div>
              {newImage && (
                <img
                  src={newImage}
                  alt="Preview"
                  className="mt-2 h-16 w-16 rounded-md border border-border object-cover"
                />
              )}
            </div>
            <div>
              <label htmlFor="add-description" className="mb-1.5 block text-sm font-medium text-foreground">
                Description
              </label>
              <input
                id="add-description"
                type="text"
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={savingNew}
              className="inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {savingNew ? "Saving..." : "Save product"}
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="inline-flex h-10 items-center px-3 text-sm text-muted-foreground hover:text-foreground"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading && (
        <div className="space-y-3">
          {[1, 2, 3].map((row) => (
            <div key={row} className="h-14 animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-destructive/40 bg-card p-5 text-sm">
          <p className="text-destructive">{error}</p>
          <button
            type="button"
            onClick={loadProducts}
            className="inline-flex h-9 items-center rounded-md border border-input bg-background px-3.5 text-sm font-medium text-foreground hover:bg-muted"
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <div className="rounded-xl border border-border bg-card p-10 text-center text-sm text-muted-foreground">
          No products yet.
        </div>
      )}

      {!loading && !error && products.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <div className="hidden grid-cols-12 border-b border-border bg-muted/50 px-5 py-3 text-sm font-medium text-muted-foreground sm:grid">
            <span className="col-span-5">Name</span>
            <span className="col-span-3">Category</span>
            <span className="col-span-1 text-right">Stock</span>
            <span className="col-span-2 text-right">Price</span>
            <span className="col-span-1 text-right">Action</span>
          </div>

          <div className="divide-y divide-border">
            {products.map((product) => {
              const isEditing = editingId === product._id;

              return (
                <div key={product._id}>
                  <div className="grid grid-cols-1 items-center gap-2 px-5 py-4 text-sm sm:grid-cols-12">
                    <div className="font-medium text-foreground sm:col-span-5">
                      {product.name}
                    </div>
                    <div className="text-muted-foreground sm:col-span-3">
                      <span className="sm:hidden">Category: </span>
                      {product.category || "—"}
                    </div>
                    <div className="tabular-nums text-muted-foreground sm:col-span-1 sm:text-right">
                      <span className="sm:hidden">Stock: </span>
                      {product.stock ?? 0}
                    </div>
                    <div className="font-semibold tabular-nums text-foreground sm:col-span-2 sm:text-right">
                      ${product.price}
                    </div>
                    <div className="pt-1 sm:col-span-1 sm:pt-0 sm:text-right">
                      <button
                        type="button"
                        aria-expanded={isEditing}
                        onClick={() => openEdit(product)}
                        className="text-sm font-medium text-foreground underline hover:opacity-75"
                      >
                        {isEditing ? "Close" : "Edit"}
                      </button>
                    </div>
                  </div>

                  {isEditing && (
                    <form
                      onSubmit={(e) => handleSaveEdit(e, product._id)}
                      className="space-y-4 border-t border-border bg-muted/30 px-5 py-5"
                    >
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div>
                          <label htmlFor={`edit-name-${product._id}`} className="mb-1.5 block text-sm font-medium text-foreground">
                            Name
                          </label>
                          <input
                            id={`edit-name-${product._id}`}
                            type="text"
                            required
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
                          />
                        </div>
                        <div>
                          <label htmlFor={`edit-category-${product._id}`} className="mb-1.5 block text-sm font-medium text-foreground">
                            Category
                          </label>
                          <input
                            id={`edit-category-${product._id}`}
                            type="text"
                            required
                            value={editCategory}
                            onChange={(e) => setEditCategory(e.target.value)}
                            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
                          />
                        </div>
                        <div>
                          <label htmlFor={`edit-price-${product._id}`} className="mb-1.5 block text-sm font-medium text-foreground">
                            Price
                          </label>
                          <input
                            id={`edit-price-${product._id}`}
                            type="number"
                            required
                            min="0"
                            step="any"
                            value={editPrice}
                            onChange={(e) => setEditPrice(e.target.value)}
                            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm tabular-nums text-foreground"
                          />
                        </div>
                        <div>
                          <label htmlFor={`edit-stock-${product._id}`} className="mb-1.5 block text-sm font-medium text-foreground">
                            Stock
                          </label>
                          <input
                            id={`edit-stock-${product._id}`}
                            type="number"
                            required
                            min="0"
                            value={editStock}
                            onChange={(e) => setEditStock(e.target.value)}
                            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm tabular-nums text-foreground"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label htmlFor={`edit-image-${product._id}`} className="mb-1.5 block text-sm font-medium text-foreground">
                            Image
                          </label>
                          <div className="flex items-center gap-2">
                            <input
                              id={`edit-image-${product._id}`}
                              type="text"
                              placeholder="Paste URL or upload"
                              value={editImage}
                              onChange={(e) => setEditImage(e.target.value)}
                              className="h-10 flex-1 rounded-md border border-input bg-background px-3 text-sm text-foreground"
                            />
                            <label className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-md border border-input bg-background px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted">
                              <Upload className="h-4 w-4" />
                              <span>{uploadingImage ? "Uploading..." : "Upload"}</span>
                              <input
                                type="file"
                                accept="image/*"
                                disabled={uploadingImage}
                                onChange={(e) => handleImageUpload(e, setEditImage)}
                                className="sr-only"
                              />
                            </label>
                          </div>
                          {editImage && (
                            <img
                              src={editImage}
                              alt="Preview"
                              className="mt-2 h-16 w-16 rounded-md border border-border object-cover"
                            />
                          )}
                        </div>
                        <div>
                          <label htmlFor={`edit-desc-${product._id}`} className="mb-1.5 block text-sm font-medium text-foreground">
                            Description
                          </label>
                          <input
                            id={`edit-desc-${product._id}`}
                            type="text"
                            value={editDescription}
                            onChange={(e) => setEditDescription(e.target.value)}
                            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <div className="flex items-center gap-3">
                          <button
                            type="submit"
                            disabled={savingEdit}
                            className="inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
                          >
                            {savingEdit ? "Saving..." : "Save"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="inline-flex h-10 items-center px-3 text-sm text-muted-foreground hover:text-foreground"
                          >
                            Cancel
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDelete(product._id)}
                          className="inline-flex h-10 items-center px-2 text-sm font-medium text-destructive underline hover:opacity-80"
                        >
                          Delete
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </main>
  );
}
