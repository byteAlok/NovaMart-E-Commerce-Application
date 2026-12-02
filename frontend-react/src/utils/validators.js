export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

export function validatePasswordStrength(password) {
  const val = String(password || '');
  if (val.length < 8) return 'Password must be at least 8 characters long';
  if (val.length > 72) return 'Password must not exceed 72 characters';
  if (!/[A-Z]/.test(val)) return 'Password must contain at least one uppercase letter';
  if (!/[a-z]/.test(val)) return 'Password must contain at least one lowercase letter';
  if (!/[0-9]/.test(val)) return 'Password must contain at least one digit';
  return null;
}

export function isValidOtp(otp) {
  return /^\d{6}$/.test(String(otp || '').trim());
}

export function validateImageFile(file, maxMb = 5) {
  if (!file) return 'Please select an image file';
  const allowed = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowed.includes(file.type)) {
    return 'Only JPEG, PNG, and WEBP image files are supported';
  }
  if (file.size > maxMb * 1024 * 1024) {
    return `Image size must be under ${maxMb} MB`;
  }
  return null;
}
