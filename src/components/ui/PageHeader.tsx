import type { ReactNode } from "react";
import { motion } from "motion/react";
import { riseItem, staggerContainer } from "../../app/motion";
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
    <motion.header
      className={styles.header}
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
    >
      <div>
        {kicker && (
          <motion.span variants={riseItem}>{kicker}</motion.span>
        )}
        <motion.h1 variants={riseItem}>{title}</motion.h1>
        <motion.p variants={riseItem}>{description}</motion.p>
      </div>

      {action && <motion.div variants={riseItem}>{action}</motion.div>}
    </motion.header>
  );
}
