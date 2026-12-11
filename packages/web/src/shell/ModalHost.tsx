import { Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';
import { useShell } from './shellContext';

export function ModalHost() {
  const { activeModal, closeModal } = useShell();

  if (!activeModal) return null;

  return (
    <Dialog
      open
      onClose={closeModal}
      transitionDuration={0}
      aria-labelledby={`modal-title-${activeModal.id}`}
      fullWidth
      maxWidth="sm"
    >
      <DialogTitle id={`modal-title-${activeModal.id}`}>{activeModal.title}</DialogTitle>
      <DialogContent dividers>{activeModal.content}</DialogContent>
      <DialogActions>
        <Button onClick={closeModal} variant="contained">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}
