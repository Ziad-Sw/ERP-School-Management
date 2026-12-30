import { AuthShell } from '../components/AuthShell';
import { SignupForm } from '../components/SignupForm';

export function SignupPage() {
  return (
    <AuthShell>
      <SignupForm />
    </AuthShell>
  );
}
