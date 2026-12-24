export function getProfilePasswordIssues(password: string) {
  const issues = [];
  if (password.length < 8) issues.push('minLength');
  if (password.length > 32) issues.push('maxLength');
  if (!/[A-Z]/.test(password)) issues.push('uppercase');
  if (!/[a-z]/.test(password)) issues.push('lowercase');
  if (!/[0-9]/.test(password)) issues.push('number');
  if (/^[^a-zA-Z0-9@$!%*?&]/.test(password)) issues.push('firstCharacter');
  return issues;
}

export function getProfilePasswordError(error: unknown) {
  const message = (error as { response?: { data?: { message?: unknown } } } | null)?.response?.data?.message;
  const messages = Array.isArray(message) ? message : [message];
  if (messages.includes('Current password is incorrect')) return 'currentPasswordIncorrect';
  if (messages.includes('New password must be different from current password')) return 'passwordMustDiffer';
  return undefined;
}
