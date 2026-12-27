import React from 'react';
import { ControlSize, VariantColor } from '../../types';
import { Button } from '../Button';
import { Modal } from '../Modal';

export interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  content: React.ReactNode;
  onClose: () => void;
  onConfirm: () => void;
  modalWidth?: string;
  variantPrimary?: VariantColor;
  variantSecondary?: VariantColor;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmButtonProps?: React.ComponentProps<typeof Button>;
  cancelButtonProps?: React.ComponentProps<typeof Button>;
  /** See `Modal`. Escape cancels. */
  closeOnEsc?: boolean;
  /** See `Modal`. */
  trapFocus?: boolean;
  /** See `Modal`. */
  lockScroll?: boolean;
  /** Touch-friendly size for both buttons, as wide as their labels. Without it, both are 100 by 30 pixels. */
  buttonSize?: ControlSize;
}

const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  title,
  content,
  onClose,
  onConfirm,
  modalWidth = '400px',
  variantPrimary = 'warning',
  variantSecondary = 'secondary',
  confirmLabel = 'ACEITAR',
  cancelLabel = 'CANCELAR',
  confirmButtonProps,
  cancelButtonProps,
  closeOnEsc,
  trapFocus,
  lockScroll,
  buttonSize,
}) => {
  const defaultButtonStyle: React.CSSProperties = {
    borderRadius: '5px',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  };

  const renderButton = (
    label: string,
    variant: VariantColor,
    onClick: () => void,
    props?: React.ComponentProps<typeof Button>
  ) => (
    <Button
      variant={variant}
      {...(buttonSize ? { size: buttonSize } : { width: '100px', height: '30px', style: defaultButtonStyle })}
      description={label}
      onClick={onClick}
      {...props}
    />
  );

  return (
    <Modal
      isOpen={isOpen}
      variant={variantPrimary}
      title={title}
      content={content}
      modalWidth={modalWidth}
      maxWidth="85%"
      onClose={onClose}
      showCloseButton={false}
      closeOnEsc={closeOnEsc}
      trapFocus={trapFocus}
      lockScroll={lockScroll}
      actions={
        <>
          {renderButton(cancelLabel, variantSecondary, onClose, cancelButtonProps)}
          {renderButton(confirmLabel, variantPrimary, () => {
            onConfirm();
            onClose();
          }, confirmButtonProps)}
        </>
      }
    />
  );
};

export default ConfirmModal;
