import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ImagePlus, Loader2, Package, Trash2, X } from 'lucide-react';
import { productApi } from '../../api/product.api.js';
import { resolveAssetUrl } from '../../config/loadConfig.js';
import { extractErrorMessage } from '../../utils/formatters.js';
import { validateImageFile } from '../../utils/validators.js';
import { normalizeStandardCategories } from '../../utils/constants.js';
import { Alert } from '../../components/common/Alert.jsx';
import { CategorySelect } from '../../components/common/CategorySelect.jsx';
import { Loader } from '../../components/common/Loader.jsx';
import { MediaImage } from '../../components/common/MediaImage.jsx';

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-200/70 disabled:text-slate-500 dark:border-[#36496C] dark:bg-[#202E49] dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus:border-indigo-400 dark:disabled:bg-[#131D31] dark:disabled:text-slate-400';
const labelClass =
  'mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-700 dark:text-slate-200';

const createInitialForm = () => ({
  title: '',
  sku: '',
  description: '',
  price: '',
  currency: 'USD',
  stockQuantity: '0',
  categoryId: '',
  isActive: true,
});

export function SellerProductFormPage() {
  const { productId } = useParams();
  const isEdit = Boolean(productId);
  const navigate = useNavigate();
  const submittingRef = useRef(false);

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(createInitialForm);
  const [existingImages, setExistingImages] = useState([]);
  const [pendingFiles, setPendingFiles] = useState([]);
  const [pendingPreviews, setPendingPreviews] = useState([]);

  useEffect(() => {
    const previews = pendingFiles.map((file) => ({
      name: file.name,
      url: URL.createObjectURL(file),
    }));
    setPendingPreviews(previews);
    return () => {
      previews.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, [pendingFiles]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    let active = true;
    submittingRef.current = false;
    setForm(createInitialForm());
    setExistingImages([]);
    setPendingFiles([]);
    setAlert(null);
    setSaving(false);
    setUploading(false);

    async function initForm() {
      setLoading(true);
      try {
        const catRes = await productApi.listCategories();
        if (!active) return;
        const cats = normalizeStandardCategories(catRes.data || []);
        setCategories(cats);

        if (isEdit) {
          const prodRes = await productApi.getProduct(productId);
          if (!active) return;
          const p = prodRes.data;
          setForm({
            title: p.title,
            sku: p.sku,
            description: p.description,
            price: String(p.price),
            currency: p.currency || 'USD',
            stockQuantity: String(p.stockQuantity),
            categoryId: p.categoryId,
            isActive: Boolean(p.isActive),
          });
          setExistingImages(p.images || []);
        }
      } catch (err) {
        if (active) setAlert({ type: 'danger', message: extractErrorMessage(err) });
      } finally {
        if (active) setLoading(false);
      }
    }
    initForm();
    return () => {
      active = false;
    };
  }, [isEdit, productId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submittingRef.current || saving) return;

    submittingRef.current = true;
    setSaving(true);
    setAlert(null);

    try {
      const payload = {
        title: form.title.trim(),
        ...(isEdit ? {} : { sku: form.sku.trim() }),
        description: form.description.trim(),
        price: Number(form.price),
        currency: form.currency.trim().toUpperCase(),
        stockQuantity: Number(form.stockQuantity),
        categoryId: form.categoryId,
        isActive: form.isActive,
      };

      if (isEdit) {
        await productApi.updateProduct(productId, payload);
        navigate('/seller/products', {
          state: {
            toast: { type: 'success', message: 'Product updated successfully.' },
          },
        });
        return;
      }

      const res = await productApi.createProduct(payload);
      const createdId = res.data.id;

      let imageUploadWarning = null;
      if (pendingFiles.length > 0) {
        try {
          await productApi.uploadImages(createdId, pendingFiles);
        } catch (uploadErr) {
          imageUploadWarning = extractErrorMessage(uploadErr);
        }
      }

      setForm(createInitialForm());
      setPendingFiles([]);
      setAlert(
        imageUploadWarning
          ? {
              type: 'warning',
              message: `Product created successfully, but image upload failed: ${imageUploadWarning}`,
            }
          : {
              type: 'success',
              message: 'Product created successfully.',
            },
      );
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setAlert({ type: 'danger', message: extractErrorMessage(err) });
    } finally {
      submittingRef.current = false;
      setSaving(false);
    }
  };

  const handleFileSelection = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    if (files.length > 5) {
      setAlert({ type: 'danger', message: 'You can upload up to 5 images at once.' });
      return;
    }

    for (const file of files) {
      const errMsg = validateImageFile(file);
      if (errMsg) {
        setAlert({ type: 'danger', message: `${file.name}: ${errMsg}` });
        return;
      }
    }

    if (!isEdit) {
      setPendingFiles(files);
      e.target.value = '';
      return;
    }

    setUploading(true);
    setAlert(null);
    try {
      const res = await productApi.uploadImages(productId, files);
      setExistingImages(res.data.images || []);
      setAlert({ type: 'success', message: 'Product image(s) uploaded.' });
    } catch (err) {
      setAlert({ type: 'danger', message: extractErrorMessage(err) });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDeleteImage = async (imageId) => {
    setAlert(null);
    try {
      const res = await productApi.deleteImage(productId, imageId);
      setExistingImages(res.data.images || []);
    } catch (err) {
      setAlert({ type: 'danger', message: extractErrorMessage(err) });
    }
  };

  if (loading) return <Loader message="Loading product editor..." />;

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/seller/products"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 transition hover:underline dark:text-cyan-300"
        >
          <ArrowLeft size={16} />
          <span>Back to My Products</span>
        </Link>
        <h1 className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-slate-100">
          {isEdit ? 'Edit Product' : 'Add New Product'}
        </h1>
      </div>

      {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-xl border border-slate-200/90 bg-[#F9FBFD] p-6 shadow-xs dark:border-[#2B3B58] dark:bg-[#18243A]"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label htmlFor="prod-title" className={labelClass}>
              Product Name
            </label>
            <input
              id="prod-title"
              className={inputClass}
              placeholder="Enter product name"
              required
              minLength={2}
              maxLength={180}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>

          <div>
            <label htmlFor="prod-sku" className={labelClass}>
              Product Code
            </label>
            <input
              id="prod-sku"
              className={inputClass}
              placeholder="Enter a unique product code"
              required={!isEdit}
              disabled={isEdit}
              minLength={2}
              maxLength={64}
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
            />
            <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
              A unique code to identify your product.
            </p>
          </div>

          <div>
            <label htmlFor="prod-cat" className={labelClass}>
              Category ({categories.length} Available)
            </label>
            <CategorySelect
              id="prod-cat"
              required
              categories={categories}
              placeholder="Choose a category"
              value={form.categoryId}
              onChange={(nextCategoryId) => setForm({ ...form, categoryId: nextCategoryId })}
            />
          </div>

          <div>
            <label htmlFor="prod-price" className={labelClass}>
              Product Price
            </label>
            <input
              id="prod-price"
              className={inputClass}
              type="number"
              placeholder="Enter product price"
              required
              min="0.01"
              step="0.01"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
            />
          </div>

          <div>
            <label htmlFor="prod-curr" className={labelClass}>
              Currency Code
            </label>
            <input
              id="prod-curr"
              className={inputClass}
              placeholder="Enter currency code (e.g. INR, USD)"
              required
              maxLength={3}
              value={form.currency}
              onChange={(e) => setForm({ ...form, currency: e.target.value.toUpperCase() })}
            />
          </div>

          <div>
            <label htmlFor="prod-stock" className={labelClass}>
              Available Stock
            </label>
            <input
              id="prod-stock"
              className={inputClass}
              type="number"
              placeholder="Enter available quantity"
              required
              min="0"
              value={form.stockQuantity}
              onChange={(e) => setForm({ ...form, stockQuantity: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label htmlFor="prod-desc" className={labelClass}>
            Describe Your Product
          </label>
          <textarea
            id="prod-desc"
            className={inputClass}
            rows={4}
            placeholder="Describe your product features, materials, dimensions, and key highlights..."
            required
            minLength={10}
            maxLength={5000}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-300">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            className="h-4 w-4 accent-indigo-600 dark:accent-indigo-400"
          />
          <span>Active (visible in public store catalog)</span>
        </label>

        <div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>
              {saving
                ? isEdit
                  ? 'Saving Changes...'
                  : 'Creating...'
                : isEdit
                  ? 'Save Changes'
                  : 'Create Product'}
            </span>
          </button>
        </div>
      </form>

      <section className="space-y-4 rounded-xl border border-slate-200/90 bg-[#F9FBFD] p-6 shadow-xs dark:border-[#2B3B58] dark:bg-[#18243A]">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-[#2B3B58]">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Product Images</h2>
            <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
              Upload up to 5 JPEG, PNG, or WEBP images (max 5MB each).
            </p>
          </div>
          <label
            className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-[#EFF3F8] px-4 py-2 text-sm font-semibold text-slate-800 transition hover:border-indigo-500 hover:text-indigo-700 dark:border-[#36496C] dark:bg-[#202E49] dark:text-slate-100 dark:hover:border-cyan-400 dark:hover:text-cyan-300 ${
              uploading ? 'pointer-events-none opacity-60' : ''
            }`}
          >
            <ImagePlus size={16} />
            <span>{uploading ? 'Uploading...' : 'Select Images'}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              hidden
              disabled={uploading}
              onChange={handleFileSelection}
            />
          </label>
        </div>

        {!isEdit && pendingPreviews.length > 0 && (
          <div className="space-y-3">
            <p className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-800 dark:border-indigo-400/35 dark:bg-indigo-500/15 dark:text-indigo-200">
              {pendingPreviews.length} image(s) queued — they will upload automatically when you create the
              product.
            </p>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {pendingPreviews.map((preview, idx) => (
                <div
                  key={`${preview.name}-${idx}`}
                  className="overflow-hidden rounded-xl border border-slate-300 bg-[#EFF3F8] dark:border-[#36496C] dark:bg-[#202E49]"
                >
                  <div className="aspect-square bg-[#F8FAFC] p-2 dark:bg-slate-200/95">
                    <MediaImage
                      src={preview.url}
                      alt={preview.name}
                      fallbackIcon={Package}
                      iconClassName="h-8 w-8"
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-slate-200 px-3 py-2 dark:border-[#36496C]">
                    <span className="truncate text-xs font-medium text-slate-700 dark:text-slate-300">
                      {preview.name}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setPendingFiles((prev) => prev.filter((_, itemIdx) => itemIdx !== idx))
                      }
                      aria-label={`Remove queued image ${preview.name}`}
                      className="shrink-0 rounded p-0.5 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/15"
                    >
                      <X size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {isEdit && existingImages.length === 0 && (
          <p className="text-sm text-slate-600 dark:text-slate-400">
            No images uploaded for this product yet.
          </p>
        )}

        {existingImages.length > 0 && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {existingImages.map((img) => (
              <div
                key={img.id}
                className="overflow-hidden rounded-xl border border-slate-300 bg-[#EFF3F8] dark:border-[#36496C] dark:bg-[#202E49]"
              >
                <div className="aspect-square bg-[#F8FAFC] p-2 dark:bg-slate-200/95">
                  <MediaImage
                    src={resolveAssetUrl('product', img.url)}
                    alt="Product"
                    fallbackIcon={Package}
                    iconClassName="h-8 w-8"
                    fallbackClassName="text-slate-400 dark:text-slate-500"
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="flex items-center justify-between border-t border-slate-200 px-3 py-2 dark:border-[#36496C]">
                  {img.isPrimary ? (
                    <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[11px] font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200">
                      Primary
                    </span>
                  ) : (
                    <span />
                  )}
                  <button
                    type="button"
                    onClick={() => handleDeleteImage(img.id)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                  >
                    <Trash2 size={13} />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
