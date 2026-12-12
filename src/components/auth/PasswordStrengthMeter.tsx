import type { ReactElement } from 'react';
import { evaluatePasswordStrength } from '../../lib/authTypes';

interface PasswordStrengthMeterProps {
  password: string;
}

/**
 * Reusable password strength meter following DESIGN.md colors and WCAG AA text contrast.
 */
export default function PasswordStrengthMeter({
  password,
}: PasswordStrengthMeterProps): ReactElement {
  const result = evaluatePasswordStrength(password);

  const barColors: Record<number, string> = {
    0: 'bg-hairline',
    1: 'bg-accent-purple',
    2: 'bg-blue-light',
    3: 'bg-primary',
    4: 'bg-primary',
  };

  return (
    <div className="mt-ds-xs" aria-live="polite">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-ink/75">
          Password strength
        </span>
        <span className="font-mono text-[11px] font-bold text-ink">
          {result.label}
        </span>
      </div>

      <div className="mt-1 grid grid-cols-4 gap-1" aria-hidden="true">
        {[1, 2, 3, 4].map((segment) => (
          <span
            key={segment}
            className={`h-1.5 rounded-full transition-colors motion-reduce:transition-none ${
              result.score >= segment ? barColors[result.score] : 'bg-canvas-soft'
            }`}
          />
        ))}
      </div>

      <ul className="m-0 mt-ds-xs grid list-none grid-cols-2 gap-x-ds-sm gap-y-0.5 p-0 text-[12px] text-ink/80">
        <li>{result.checks.minLength ? '✓' : '○'} 8+ characters</li>
        <li>{result.checks.hasUpperAndLower ? '✓' : '○'} Upper &amp; lower case</li>
        <li>{result.checks.hasNumber ? '✓' : '○'} At least one number</li>
        <li>{result.checks.hasSymbol ? '✓' : '○'} Symbol (recommended)</li>
      </ul>
    </div>
  );
}
