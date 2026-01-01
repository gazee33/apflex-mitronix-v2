import { PropsWithChildren, ReactNode } from 'react';

export function UserDropdownMenu({
  trigger,
}: PropsWithChildren<{ trigger: ReactNode }>) {
  return <>{trigger}</>;
}
