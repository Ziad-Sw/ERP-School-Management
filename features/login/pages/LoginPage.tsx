import { AuthShell } from '../components/AuthShell';
import { LoginForm } from '../components/LoginForm';

export function LoginPage() {
  return (
    <AuthShell>
      <LoginForm />
    </AuthShell>
  );
}
