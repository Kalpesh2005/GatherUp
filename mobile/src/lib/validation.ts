export const isRequired = (v: any) => {
  if (v === undefined || v === null) return false;
  if (typeof v === 'string') return v.trim().length > 0;
  if (Array.isArray(v)) return v.length > 0;
  return true;
};

export const isEmail = (v: string) => {
  if (!v) return false;
  const re = /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(".+"))@(([^<>()[\]\\.,;:\s@\"]+\.)+[^<>()[\]\\.,;:\s@\"]{2,})$/i;
  return re.test(v.trim());
};

export const isPhone = (v: string) => {
  if (!v) return false;
  const digits = v.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
};

export const isNumeric = (v: string) => {
  if (v === undefined || v === null) return false;
  return !isNaN(Number(v));
};

export const validateFields = (fields: Record<string, { value: any; rules: string[] }>) => {
  const errors: Record<string, string> = {};
  for (const key of Object.keys(fields)) {
    const { value, rules } = fields[key];
    for (const r of rules) {
      if (r === 'required') {
        if (!isRequired(value)) {
          errors[key] = 'This field is required';
          break;
        }
      } else if (r === 'email') {
        if (!isEmail(value)) {
          errors[key] = 'Enter a valid email';
          break;
        }
      } else if (r === 'phone') {
        if (!isPhone(value)) {
          errors[key] = 'Enter a valid phone number';
          break;
        }
      } else if (r === 'numeric') {
        if (!isNumeric(value)) {
          errors[key] = 'Enter a valid number';
          break;
        }
      }
    }
  }
  return errors;
};

export default {
  isRequired,
  isEmail,
  isPhone,
  isNumeric,
  validateFields,
};
