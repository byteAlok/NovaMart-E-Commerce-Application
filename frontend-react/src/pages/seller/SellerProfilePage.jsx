import { useEffect, useState } from 'react';
import { Camera, Store } from 'lucide-react';
import { sellerProfileApi } from '../../api/sellerProfile.api.js';
import { resolveAssetUrl } from '../../config/loadConfig.js';
import { extractErrorMessage } from '../../utils/formatters.js';
import { validateImageFile } from '../../utils/validators.js';
import { Alert } from '../../components/common/Alert.jsx';
import { Loader } from '../../components/common/Loader.jsx';
import { MediaImage } from '../../components/common/MediaImage.jsx';

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none dark:border-[#36496C] dark:bg-[#202E49] dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus:border-indigo-400';
const labelClass =
  'mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-700 dark:text-slate-200';

const INITIAL_SELLER_STATE = {
  storeName: '',
  storeSlug: '',
  description: '',
  businessEmail: '',
  businessPhone: '',
  taxId: '',
  businessAddress: '',
  logoUrl: null,
  bankInfo: {
    accountHolderName: '',
    bankName: '',
    accountNumber: '',
    accountNumberMasked: '',
    routingCode: '',
  },
  storeSettings: {
    returnPolicy: '30-day standard returns',
    shippingPolicy: 'Ships within 2 business days',
    supportHours: 'Mon-Fri 9AM-5PM',
    vacationMode: false,
    minOrderAmount: 0,
  },
};

export function SellerProfilePage() {
  const [profile, setProfile] = useState(INITIAL_SELLER_STATE);
  const [hasExistingProfile, setHasExistingProfile] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    let active = true;
    sellerProfileApi
      .getProfile()
      .then((res) => {
        if (!active) return;
        const d = res.data;
        setHasExistingProfile(true);
        setProfile({
          storeName: d.storeName || '',
          storeSlug: d.storeSlug || '',
          description: d.description || '',
          businessEmail: d.businessEmail || '',
          businessPhone: d.businessPhone || '',
          taxId: d.taxId || '',
          businessAddress: d.businessAddress || '',
          logoUrl: d.logoUrl || null,
          bankInfo: {
            accountHolderName: d.bankInfo?.accountHolderName || '',
            bankName: d.bankInfo?.bankName || '',
            accountNumber: '',
            accountNumberMasked: d.bankInfo?.accountNumberMasked || '',
            routingCode: d.bankInfo?.routingCode || '',
          },
          storeSettings: {
            returnPolicy: d.storeSettings?.returnPolicy || '',
            shippingPolicy: d.storeSettings?.shippingPolicy || '',
            supportHours: d.storeSettings?.supportHours || '',
            vacationMode: Boolean(d.storeSettings?.vacationMode),
            minOrderAmount: Number(d.storeSettings?.minOrderAmount || 0),
          },
        });
      })
      .catch((err) => {
        if (!active) return;
        if (err.statusCode === 404) {
          setHasExistingProfile(false);
        } else {
          setAlert({ type: 'danger', message: extractErrorMessage(err) });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setAlert(null);

    try {
      const hasBankInput =
        profile.bankInfo.accountHolderName &&
        profile.bankInfo.bankName &&
        profile.bankInfo.accountNumber &&
        profile.bankInfo.routingCode;

      const payload = {
        storeName: profile.storeName.trim(),
        ...(profile.storeSlug.trim() ? { storeSlug: profile.storeSlug.trim() } : {}),
        description: profile.description.trim(),
        businessEmail: profile.businessEmail.trim(),
        businessPhone: profile.businessPhone.trim(),
        taxId: profile.taxId.trim() || null,
        businessAddress: profile.businessAddress.trim(),
        ...(hasBankInput
          ? {
              bankInfo: {
                accountHolderName: profile.bankInfo.accountHolderName.trim(),
                bankName: profile.bankInfo.bankName.trim(),
                accountNumber: profile.bankInfo.accountNumber.trim(),
                routingCode: profile.bankInfo.routingCode.trim(),
              },
            }
          : {}),
        storeSettings: {
          returnPolicy: profile.storeSettings.returnPolicy,
          shippingPolicy: profile.storeSettings.shippingPolicy,
          supportHours: profile.storeSettings.supportHours,
          vacationMode: Boolean(profile.storeSettings.vacationMode),
          minOrderAmount: Number(profile.storeSettings.minOrderAmount || 0),
        },
      };

      const res = await sellerProfileApi.updateProfile(payload);
      setHasExistingProfile(true);
      setProfile((prev) => ({
        ...prev,
        storeSlug: res.data.storeSlug,
        bankInfo: {
          ...prev.bankInfo,
          accountNumber: '',
          accountNumberMasked: res.data.bankInfo?.accountNumberMasked || '',
        },
      }));
      setAlert({ type: 'success', message: 'Store profile & settings saved successfully.' });
    } catch (err) {
      setAlert({ type: 'danger', message: extractErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      setAlert({ type: 'danger', message: validationError });
      return;
    }

    setUploadingLogo(true);
    setAlert(null);
    try {
      const res = await sellerProfileApi.uploadLogo(file);
      setProfile((prev) => ({ ...prev, logoUrl: res.data.logoUrl }));
      setAlert({ type: 'success', message: 'Store logo uploaded successfully.' });
    } catch (err) {
      setAlert({ type: 'danger', message: extractErrorMessage(err) });
    } finally {
      setUploadingLogo(false);
      e.target.value = '';
    }
  };

  if (loading) return <Loader message="Loading seller profile..." />;

  const logoSrc = resolveAssetUrl('sellerProfile', profile.logoUrl);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">
          Store Profile &amp; Settings
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Configure public storefront details, payout bank info, and store policies.
        </p>
      </div>

      {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}

      <section className="flex flex-wrap items-center gap-5 rounded-xl border border-slate-200/90 bg-[#F9FBFD] p-6 shadow-xs dark:border-[#2B3B58] dark:bg-[#18243A]">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-300 bg-[#EFF3F8] text-slate-500 dark:border-[#36496C] dark:bg-[#202E49] dark:text-slate-400">
          <MediaImage
            src={logoSrc}
            alt="Store logo"
            fallbackIcon={Store}
            iconClassName="h-9 w-9"
            fallbackClassName="text-slate-500 dark:text-slate-400"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="space-y-2">
          <div>
            <strong className="block text-base font-bold text-slate-900 dark:text-slate-100">
              Store Logo
            </strong>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {hasExistingProfile
                ? 'JPEG, PNG or WEBP up to 5MB'
                : 'Save your store profile below before uploading a logo.'}
            </p>
          </div>
          <label
            className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-[#EFF3F8] px-3.5 py-1.5 text-xs font-semibold text-slate-800 transition hover:border-indigo-500 hover:text-indigo-700 dark:border-[#36496C] dark:bg-[#202E49] dark:text-slate-100 dark:hover:border-cyan-400 dark:hover:text-cyan-300 ${
              !hasExistingProfile || uploadingLogo ? 'pointer-events-none opacity-50' : ''
            }`}
          >
            <Camera size={15} />
            <span>{uploadingLogo ? 'Uploading...' : 'Upload Logo'}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              hidden
              disabled={!hasExistingProfile || uploadingLogo}
              onChange={handleLogoUpload}
            />
          </label>
        </div>
      </section>

      <form onSubmit={handleSave} className="space-y-6">
        <section className="space-y-4 rounded-xl border border-slate-200/90 bg-[#F9FBFD] p-6 shadow-xs dark:border-[#2B3B58] dark:bg-[#18243A]">
          <h2 className="border-b border-slate-200 pb-3 text-lg font-bold text-slate-900 dark:border-[#2B3B58] dark:text-slate-100">
            Store Information
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label htmlFor="sp-name" className={labelClass}>
                Store Name
              </label>
              <input
                id="sp-name"
                className={inputClass}
                placeholder="Enter your store name"
                required
                minLength={2}
                value={profile.storeName}
                onChange={(e) => setProfile({ ...profile, storeName: e.target.value })}
              />
            </div>

            <div>
              <label htmlFor="sp-slug" className={labelClass}>
                Store Web Link Name (Optional)
              </label>
              <input
                id="sp-slug"
                className={inputClass}
                value={profile.storeSlug}
                onChange={(e) => setProfile({ ...profile, storeSlug: e.target.value })}
                placeholder="Auto-generated from store name if blank"
              />
            </div>

            <div>
              <label htmlFor="sp-email" className={labelClass}>
                Business Email Address
              </label>
              <input
                id="sp-email"
                className={inputClass}
                type="email"
                placeholder="Enter your business email address"
                required
                value={profile.businessEmail}
                onChange={(e) => setProfile({ ...profile, businessEmail: e.target.value })}
              />
            </div>

            <div>
              <label htmlFor="sp-phone" className={labelClass}>
                Business Mobile / Phone Number
              </label>
              <input
                id="sp-phone"
                type="tel"
                className={inputClass}
                placeholder="Enter your 10-digit business phone number"
                required
                value={profile.businessPhone}
                onChange={(e) => setProfile({ ...profile, businessPhone: e.target.value })}
              />
            </div>

            <div>
              <label htmlFor="sp-tax" className={labelClass}>
                GSTIN / Tax ID (Optional)
              </label>
              <input
                id="sp-tax"
                className={inputClass}
                placeholder="Enter your 15-character GSTIN or Tax ID (optional)"
                value={profile.taxId}
                onChange={(e) => setProfile({ ...profile, taxId: e.target.value })}
              />
            </div>

            <div>
              <label htmlFor="sp-addr" className={labelClass}>
                Business Address
              </label>
              <input
                id="sp-addr"
                className={inputClass}
                placeholder="Enter your registered business address"
                required
                value={profile.businessAddress}
                onChange={(e) => setProfile({ ...profile, businessAddress: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label htmlFor="sp-desc" className={labelClass}>
              Describe Your Store
            </label>
            <textarea
              id="sp-desc"
              className={inputClass}
              rows={3}
              placeholder="Tell buyers about your brand, product specialties, and store promise..."
              value={profile.description}
              onChange={(e) => setProfile({ ...profile, description: e.target.value })}
            />
          </div>
        </section>

        <section className="space-y-4 rounded-xl border border-slate-200/90 bg-[#F9FBFD] p-6 shadow-xs dark:border-[#2B3B58] dark:bg-[#18243A]">
          <div className="border-b border-slate-200 pb-3 dark:border-[#2B3B58]">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Payout Bank Details
            </h2>
            {profile.bankInfo.accountNumberMasked && (
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Current stored account:{' '}
                <strong className="text-slate-900 dark:text-slate-100">
                  {profile.bankInfo.accountNumberMasked}
                </strong>{' '}
                (enter all 4 bank fields below to update)
              </p>
            )}
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="bank-holder" className={labelClass}>
                Bank Account Holder Name
              </label>
              <input
                id="bank-holder"
                className={inputClass}
                placeholder="Enter bank account holder name"
                value={profile.bankInfo.accountHolderName}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    bankInfo: { ...profile.bankInfo, accountHolderName: e.target.value },
                  })
                }
              />
            </div>

            <div>
              <label htmlFor="bank-name" className={labelClass}>
                Bank Name
              </label>
              <input
                id="bank-name"
                className={inputClass}
                placeholder="Enter your bank name"
                value={profile.bankInfo.bankName}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    bankInfo: { ...profile.bankInfo, bankName: e.target.value },
                  })
                }
              />
            </div>

            <div>
              <label htmlFor="bank-acct" className={labelClass}>
                Bank Account Number
              </label>
              <input
                id="bank-acct"
                className={inputClass}
                value={profile.bankInfo.accountNumber}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    bankInfo: { ...profile.bankInfo, accountNumber: e.target.value },
                  })
                }
                placeholder={profile.bankInfo.accountNumberMasked || 'Enter your bank account number'}
              />
            </div>

            <div>
              <label htmlFor="bank-route" className={labelClass}>
                IFSC Code
              </label>
              <input
                id="bank-route"
                className={inputClass}
                placeholder="Enter your 11-character IFSC code"
                value={profile.bankInfo.routingCode}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    bankInfo: { ...profile.bankInfo, routingCode: e.target.value },
                  })
                }
              />
            </div>
          </div>
        </section>

        <section className="space-y-4 rounded-xl border border-slate-200/90 bg-[#F9FBFD] p-6 shadow-xs dark:border-[#2B3B58] dark:bg-[#18243A]">
          <h2 className="border-b border-slate-200 pb-3 text-lg font-bold text-slate-900 dark:border-[#2B3B58] dark:text-slate-100">
            Store Settings
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="set-ret" className={labelClass}>
                Return Policy
              </label>
              <input
                id="set-ret"
                className={inputClass}
                placeholder="Describe your return policy (e.g. 7-day easy returns)"
                value={profile.storeSettings.returnPolicy}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    storeSettings: { ...profile.storeSettings, returnPolicy: e.target.value },
                  })
                }
              />
            </div>

            <div>
              <label htmlFor="set-ship" className={labelClass}>
                Shipping Policy
              </label>
              <input
                id="set-ship"
                className={inputClass}
                placeholder="Describe your shipping policy (e.g. Ships within 2 business days)"
                value={profile.storeSettings.shippingPolicy}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    storeSettings: { ...profile.storeSettings, shippingPolicy: e.target.value },
                  })
                }
              />
            </div>

            <div>
              <label htmlFor="set-hours" className={labelClass}>
                Customer Support Hours
              </label>
              <input
                id="set-hours"
                className={inputClass}
                placeholder="Enter support hours (e.g. Mon-Sat 9 AM - 6 PM)"
                value={profile.storeSettings.supportHours}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    storeSettings: { ...profile.storeSettings, supportHours: e.target.value },
                  })
                }
              />
            </div>

            <div>
              <label htmlFor="set-min" className={labelClass}>
                Minimum Order Amount
              </label>
              <input
                id="set-min"
                className={inputClass}
                type="number"
                placeholder="Enter minimum order amount (e.g. 0)"
                min="0"
                step="0.01"
                value={profile.storeSettings.minOrderAmount}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    storeSettings: {
                      ...profile.storeSettings,
                      minOrderAmount: Number(e.target.value) || 0,
                    },
                  })
                }
              />
            </div>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={profile.storeSettings.vacationMode}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  storeSettings: {
                    ...profile.storeSettings,
                    vacationMode: e.target.checked,
                  },
                })
              }
              className="h-4 w-4 accent-indigo-600 dark:accent-indigo-400"
            />
            <span>Vacation Mode (temporarily pause store fulfillment)</span>
          </label>
        </section>

        <div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            {saving ? 'Saving Store Profile...' : 'Save Store Profile & Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
