import type { ReactNode } from "react";
import clsx from "clsx";
import styles from "./PageShell.module.css";

type Props = {
  children: ReactNode;
  narrow?: boolean;
  className?: string;
};

export function PageShell({ children, narrow = false, className }: Props) {
  return (
    <div className={clsx(styles.page, narrow && styles.narrow, className)}>
      {children}
    </div>
  );
}
