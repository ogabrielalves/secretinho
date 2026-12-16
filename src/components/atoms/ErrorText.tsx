import styles from "./ErrorText.module.css";

export function ErrorText({ message }: { message: string }) {
  if (!message) return null;
  return (
    <p role="alert" className={styles.error}>
      {message}
    </p>
  );
}
