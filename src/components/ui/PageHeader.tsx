import type { ReactNode } from "react";
import styles from "./PageHeader.module.css";

type Props = {
  title: string;
  description: string;
  kicker?: string;
  action?: ReactNode;
};

export function PageHeader({
  title,
  description,
  kicker,
  action,
}: Props) {
  return (
    <header className={styles.header}>
      <div>
        {kicker && <span>{kicker}</span>}
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </header>
  );
}
