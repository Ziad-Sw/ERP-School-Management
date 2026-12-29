import { AuthShell } from '../components/AuthShell';
import { OtpForm } from '../components/OtpForm';

export function VerifyCodePage() {
  return (
    <AuthShell>
      <OtpForm />
    </AuthShell>
  );
}
