import React from 'react';
import styles from './Modal.module.css';

interface Props {
  title:    string;
  onClose:  () => void;
  children: React.ReactNode;
  width?:   number;
}

export default function Modal({ title, onClose, children, width = 480 }: Props) {
  return (
    <div className={styles.overlay} onClick={e => { if ((e.target as HTMLElement).classList.contains(styles.overlay)) onClose(); }}>
      <div className={styles.modal} style={{ width, maxWidth: '95vw' }}>
        <div className={styles.header}>
          <div className={styles.title}>{title}</div>
          <button className={styles.closeBtn} onClick={onClose}>✕</button>
        </div>
        <div className={styles.body}>{children}</div>
      </div>
    </div>
  );
}
