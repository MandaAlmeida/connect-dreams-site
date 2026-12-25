import { useEffect, useRef, type ReactNode } from 'react';
import { Icon } from '../../components/Icon';

/** Janela modal nativa: Esc, foco preso e clique fora já fecham. */
export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    if (!el.open) el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={'omodal' + (wide ? ' omodal--wide' : '')}
      aria-label={title}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
    >
      <div className="omodal__box">
        <header className="omodal__head">
          <h2>{title}</h2>
          <button type="button" className="oicon" onClick={onClose} aria-label="Fechar"><Icon name="x" size={20} /></button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
