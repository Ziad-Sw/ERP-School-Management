import { AuthShell } from '../components/AuthShell';
import { PhoneForm } from '../components/PhoneForm';

export function ForgotPasswordPage() {
  return (
    <AuthShell>
      <PhoneForm />
    </AuthShell>
  );
}
