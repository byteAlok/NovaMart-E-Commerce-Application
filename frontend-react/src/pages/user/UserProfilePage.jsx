import { useCallback, useEffect, useState } from 'react';
import { Camera, MapPin, Plus, Trash2, Star, User } from 'lucide-react';
import { userProfileApi } from '../../api/userProfile.api.js';
import { resolveAssetUrl } from '../../config/loadConfig.js';
import { GENDER_OPTIONS } from '../../utils/constants.js';
import { extractErrorMessage } from '../../utils/formatters.js';
import { validateImageFile } from '../../utils/validators.js';
import { Alert } from '../../components/common/Alert.jsx';
import { Loader } from '../../components/common/Loader.jsx';
import { MediaImage } from '../../components/common/MediaImage.jsx';

const EMPTY_ADDRESS_FORM = {
  label: 'Home',
  recipientName: '',
  phone: '',
  streetLine1: '',
  streetLine2: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'US',
  isDefault: false,
};

const fieldClass =
  'w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none dark:border-[#36496C] dark:bg-[#202E49] dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus:border-indigo-400';
const optionClass = 'bg-[#F8FAFC] text-slate-900 dark:bg-[#202E49] dark:text-slate-100';
const labelClass = 'mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200';

export function UserProfilePage() {
  const [profile, setProfile] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);

  const [alert, setAlert] = useState(null);
  const [addressForm, setAddressForm] = useState(EMPTY_ADDRESS_FORM);
  const [editingAddressId, setEditingAddressId] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [profRes, addrRes] = await Promise.all([
        userProfileApi.getProfile(),
        userProfileApi.listAddresses(),
      ]);
      setProfile(profRes.data);
      setAddresses(addrRes.data || []);
    } catch (err) {
      setAlert({ type: 'danger', message: extractErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!profile) return;
    setSavingProfile(true);
    setAlert(null);
    try {
      const res = await userProfileApi.updateProfile({
        firstName: profile.firstName,
        lastName: profile.lastName,
        phone: profile.phone || null,
        dateOfBirth: profile.dateOfBirth || null,
        gender: profile.gender || null,
        preferences: profile.preferences,
      });
      setProfile(res.data);
      setAlert({ type: 'success', message: 'Profile and preferences updated successfully.' });
    } catch (err) {
      setAlert({ type: 'danger', message: extractErrorMessage(err) });
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      setAlert({ type: 'danger', message: validationError });
      return;
    }

    setUploadingPhoto(true);
    setAlert(null);
    try {
      const res = await userProfileApi.uploadPhoto(file);
      setProfile((prev) => ({ ...prev, avatarUrl: res.data.avatarUrl }));
      setAlert({ type: 'success', message: 'Profile photo updated.' });
    } catch (err) {
      setAlert({ type: 'danger', message: extractErrorMessage(err) });
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  };

  const handleAddressSubmit = async (e) => {
    e.preventDefault();
    setSavingAddress(true);
    setAlert(null);
    try {
      const payload = {
        ...addressForm,
        streetLine2: addressForm.streetLine2 || null,
      };
      if (editingAddressId) {
        await userProfileApi.updateAddress(editingAddressId, payload);
        setAlert({ type: 'success', message: 'Address updated.' });
      } else {
        await userProfileApi.addAddress(payload);
        setAlert({ type: 'success', message: 'Address added.' });
      }
      setEditingAddressId(null);
      setAddressForm(EMPTY_ADDRESS_FORM);
      const addrRes = await userProfileApi.listAddresses();
      setAddresses(addrRes.data || []);
    } catch (err) {
      setAlert({ type: 'danger', message: extractErrorMessage(err) });
    } finally {
      setSavingAddress(false);
    }
  };

  const handleSetDefault = async (addressId) => {
    try {
      await userProfileApi.setDefaultAddress(addressId);
      const addrRes = await userProfileApi.listAddresses();
      setAddresses(addrRes.data || []);
    } catch (err) {
      setAlert({ type: 'danger', message: extractErrorMessage(err) });
    }
  };

  const handleDeleteAddress = async (addressId) => {
    try {
      await userProfileApi.deleteAddress(addressId);
      setAddresses((prev) => prev.filter((a) => a.id !== addressId));
    } catch (err) {
      setAlert({ type: 'danger', message: extractErrorMessage(err) });
    }
  };

  if (loading) return <Loader message="Loading your profile..." />;

  const avatarSrc = resolveAssetUrl('userProfile', profile?.avatarUrl);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">My Profile</h1>
        <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
          Manage your personal details, avatar, preferences, and saved delivery addresses.
        </p>
      </div>

      {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <section className="space-y-5 rounded-xl border border-slate-200/90 bg-[#F9FBFD] p-5 shadow-xs sm:p-6 dark:border-[#2B3B58] dark:bg-[#18243A]">
          <div className="flex flex-wrap items-center gap-4 border-b border-slate-200 pb-4 dark:border-[#2B3B58]">
            <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-xl border border-slate-300 bg-[#EFF3F8] text-slate-500 dark:border-[#36496C] dark:bg-[#202E49] dark:text-slate-400">
              <MediaImage
                src={avatarSrc}
                alt="Profile avatar"
                fallbackIcon={User}
                iconClassName="h-9 w-9"
                fallbackClassName="text-slate-500 dark:text-slate-400"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="space-y-1.5">
              <strong className="block text-sm font-bold text-slate-900 dark:text-slate-100">
                {profile?.email}
              </strong>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                JPEG, PNG or WEBP up to 5MB
              </p>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-[#EFF3F8] px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:border-indigo-400 hover:bg-indigo-50 dark:border-[#36496C] dark:bg-[#202E49] dark:text-slate-100 dark:hover:border-cyan-400 dark:hover:bg-[#263859]">
                <Camera className="h-3.5 w-3.5" />
                <span>{uploadingPhoto ? 'Uploading...' : 'Upload Photo'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  hidden
                  disabled={uploadingPhoto}
                  onChange={handlePhotoUpload}
                />
              </label>
            </div>
          </div>

          {profile && (
            <form onSubmit={handleProfileSave} className="space-y-4">
              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label htmlFor="prof-first" className={labelClass}>
                    First Name
                  </label>
                  <input
                    id="prof-first"
                    required
                    placeholder="Enter your first name"
                    value={profile.firstName || ''}
                    onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
                    className={fieldClass}
                  />
                </div>
                <div>
                  <label htmlFor="prof-last" className={labelClass}>
                    Last Name
                  </label>
                  <input
                    id="prof-last"
                    required
                    placeholder="Enter your last name"
                    value={profile.lastName || ''}
                    onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
                    className={fieldClass}
                  />
                </div>
                <div>
                  <label htmlFor="prof-phone" className={labelClass}>
                    Mobile Number
                  </label>
                  <input
                    id="prof-phone"
                    type="tel"
                    placeholder="Enter your 10-digit mobile number"
                    value={profile.phone || ''}
                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                    className={fieldClass}
                  />
                </div>
                <div>
                  <label htmlFor="prof-dob" className={labelClass}>
                    Date of Birth
                  </label>
                  <input
                    id="prof-dob"
                    type="date"
                    placeholder="YYYY-MM-DD"
                    value={profile.dateOfBirth || ''}
                    onChange={(e) => setProfile({ ...profile, dateOfBirth: e.target.value })}
                    className={fieldClass}
                  />
                </div>
                <div>
                  <label htmlFor="prof-gender" className={labelClass}>
                    Gender
                  </label>
                  <select
                    id="prof-gender"
                    value={profile.gender || 'prefer_not_to_say'}
                    onChange={(e) => setProfile({ ...profile, gender: e.target.value })}
                    className={fieldClass}
                  >
                    <option value="" disabled className={optionClass}>
                      Select your gender
                    </option>
                    {GENDER_OPTIONS.map((g) => (
                      <option key={g.value} value={g.value} className={optionClass}>
                        {g.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="prof-curr" className={labelClass}>
                    Preferred Currency
                  </label>
                  <input
                    id="prof-curr"
                    maxLength={3}
                    placeholder="Enter currency code (e.g. INR, USD)"
                    value={profile.preferences?.currency || 'USD'}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        preferences: {
                          ...profile.preferences,
                          currency: e.target.value.toUpperCase(),
                        },
                      })
                    }
                    className={fieldClass}
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-4 pt-1 text-sm text-slate-700 dark:text-slate-300">
                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={Boolean(profile.preferences?.emailNotifications)}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        preferences: {
                          ...profile.preferences,
                          emailNotifications: e.target.checked,
                        },
                      })
                    }
                    className="h-4 w-4 accent-indigo-600 dark:accent-indigo-400"
                  />
                  <span>Email Order Notifications</span>
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={Boolean(profile.preferences?.marketingOptIn)}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        preferences: {
                          ...profile.preferences,
                          marketingOptIn: e.target.checked,
                        },
                      })
                    }
                    className="h-4 w-4 accent-indigo-600 dark:accent-indigo-400"
                  />
                  <span>Promotional Offers</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-50 dark:bg-indigo-500 dark:hover:bg-indigo-400"
              >
                {savingProfile ? 'Saving...' : 'Save Profile'}
              </button>
            </form>
          )}
        </section>

        <section className="space-y-5 rounded-xl border border-slate-200/90 bg-[#F9FBFD] p-5 shadow-xs sm:p-6 dark:border-[#2B3B58] dark:bg-[#18243A]">
          <h2 className="inline-flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-100">
            <MapPin className="h-4 w-4 text-indigo-600 dark:text-cyan-300" /> Saved Addresses
          </h2>

          {addresses.length === 0 ? (
            <p className="text-sm text-slate-600 dark:text-slate-400">
              No saved shipping addresses yet.
            </p>
          ) : (
            <div className="space-y-3">
              {addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-slate-300/80 bg-[#EFF3F8] p-3.5 dark:border-[#36496C] dark:bg-[#202E49]"
                >
                  <div className="space-y-0.5 text-sm">
                    <div className="flex items-center gap-2">
                      <strong className="text-slate-900 dark:text-slate-100">{addr.label}</strong>
                      {addr.isDefault && (
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="text-slate-800 dark:text-slate-200">
                      {addr.recipientName} • {addr.phone}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {addr.streetLine1}
                      {addr.streetLine2 ? `, ${addr.streetLine2}` : ''}, {addr.city}, {addr.state}{' '}
                      {addr.postalCode}, {addr.country}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {!addr.isDefault && (
                      <button
                        type="button"
                        onClick={() => handleSetDefault(addr.id)}
                        className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200/70 dark:text-slate-200 dark:hover:bg-[#18243A]"
                      >
                        <Star className="h-3.5 w-3.5" /> Set Default
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setEditingAddressId(addr.id);
                        setAddressForm({
                          label: addr.label,
                          recipientName: addr.recipientName,
                          phone: addr.phone,
                          streetLine1: addr.streetLine1,
                          streetLine2: addr.streetLine2 || '',
                          city: addr.city,
                          state: addr.state,
                          postalCode: addr.postalCode,
                          country: addr.country,
                          isDefault: addr.isDefault,
                        });
                      }}
                      className="rounded px-2 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 dark:text-cyan-300 dark:hover:bg-[#18243A]"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteAddress(addr.id)}
                      className="rounded p-1 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/15"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <form
            onSubmit={handleAddressSubmit}
            className="space-y-3.5 border-t border-slate-200 pt-4 dark:border-[#2B3B58]"
          >
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {editingAddressId ? 'Edit Address' : 'Add New Address'}
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="addr-label" className={labelClass}>
                  Address Tag (Home / Work)
                </label>
                <input
                  id="addr-label"
                  required
                  value={addressForm.label}
                  onChange={(e) => setAddressForm({ ...addressForm, label: e.target.value })}
                  placeholder="Enter label (e.g. Home, Office)"
                  className={fieldClass}
                />
              </div>
              <div>
                <label htmlFor="addr-recip" className={labelClass}>
                  Your Full Name
                </label>
                <input
                  id="addr-recip"
                  required
                  placeholder="Enter recipient's full name"
                  value={addressForm.recipientName}
                  onChange={(e) =>
                    setAddressForm({ ...addressForm, recipientName: e.target.value })
                  }
                  className={fieldClass}
                />
              </div>
              <div>
                <label htmlFor="addr-phone" className={labelClass}>
                  Mobile Number
                </label>
                <input
                  id="addr-phone"
                  type="tel"
                  required
                  placeholder="Enter 10-digit mobile number"
                  value={addressForm.phone}
                  onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                  className={fieldClass}
                />
              </div>
              <div>
                <label htmlFor="addr-line1" className={labelClass}>
                  House/Flat Number and Street
                </label>
                <input
                  id="addr-line1"
                  required
                  placeholder="Enter house/flat number and street"
                  value={addressForm.streetLine1}
                  onChange={(e) => setAddressForm({ ...addressForm, streetLine1: e.target.value })}
                  className={fieldClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="addr-line2" className={labelClass}>
                  Area / Locality (Optional)
                </label>
                <input
                  id="addr-line2"
                  placeholder="Enter area, locality, or nearby landmark (optional)"
                  value={addressForm.streetLine2}
                  onChange={(e) => setAddressForm({ ...addressForm, streetLine2: e.target.value })}
                  className={fieldClass}
                />
              </div>
              <div>
                <label htmlFor="addr-city" className={labelClass}>
                  City
                </label>
                <input
                  id="addr-city"
                  required
                  placeholder="Enter your city"
                  value={addressForm.city}
                  onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                  className={fieldClass}
                />
              </div>
              <div>
                <label htmlFor="addr-state" className={labelClass}>
                  State
                </label>
                <input
                  id="addr-state"
                  required
                  placeholder="Enter your state"
                  value={addressForm.state}
                  onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                  className={fieldClass}
                />
              </div>
              <div>
                <label htmlFor="addr-zip" className={labelClass}>
                  PIN Code
                </label>
                <input
                  id="addr-zip"
                  required
                  placeholder="Enter your 6-digit PIN code"
                  value={addressForm.postalCode}
                  onChange={(e) => setAddressForm({ ...addressForm, postalCode: e.target.value })}
                  className={fieldClass}
                />
              </div>
              <div>
                <label htmlFor="addr-country" className={labelClass}>
                  Country
                </label>
                <input
                  id="addr-country"
                  required
                  placeholder="Enter your country"
                  value={addressForm.country}
                  onChange={(e) => setAddressForm({ ...addressForm, country: e.target.value })}
                  className={fieldClass}
                />
              </div>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={addressForm.isDefault}
                onChange={(e) => setAddressForm({ ...addressForm, isDefault: e.target.checked })}
                className="h-4 w-4 accent-indigo-600 dark:accent-indigo-400"
              />
              <span>Set as default shipping address</span>
            </label>

            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={savingAddress}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50 dark:bg-indigo-500 dark:hover:bg-indigo-400"
              >
                <Plus className="h-4 w-4" />
                <span>
                  {savingAddress
                    ? 'Saving...'
                    : editingAddressId
                      ? 'Update Address'
                      : 'Add Address'}
                </span>
              </button>
              {editingAddressId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingAddressId(null);
                    setAddressForm(EMPTY_ADDRESS_FORM);
                  }}
                  className="rounded-lg border border-slate-300 bg-[#EFF3F8] px-4 py-2 text-sm font-medium text-slate-800 transition hover:bg-slate-200/70 dark:border-[#36496C] dark:bg-[#202E49] dark:text-slate-100 dark:hover:bg-[#263859]"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
