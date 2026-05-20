'use client';

import { Check, Circle } from 'lucide-react';
import { PASSWORD_RULES } from '@/lib/auth/password-policy';
import { cn } from '@/lib/utils';

/**
 * Checklist visual dos requisitos de senha. A lista é importada de
 * `lib/auth/password-policy` para nunca divergir do que o server valida.
 */
export function PasswordRequirements({ value }: { value: string }) {
  return (
    <ul className="flex flex-col gap-1">
      {PASSWORD_RULES.map((rule) => {
        const ok = rule.test(value);
        return (
          <li
            key={rule.id}
            className={cn(
              'flex items-center gap-2 text-xs',
              ok ? 'text-green-600 dark:text-green-400' : 'text-muted-foreground'
            )}
          >
            {ok ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <Circle className="h-3.5 w-3.5" />
            )}
            <span>{rule.label}</span>
          </li>
        );
      })}
    </ul>
  );
}
