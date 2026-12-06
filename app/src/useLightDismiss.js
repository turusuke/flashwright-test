import { onMounted } from 'vue';

export function useLightDismiss(dialogRef) {
  onMounted(() => {
    if ('closedBy' in HTMLDialogElement.prototype) return;

    const dialog = dialogRef.value;
    let pressedOutside = false;
    const outside = event => {
      const rect = dialog.getBoundingClientRect();
      return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
    };

    dialog.addEventListener('pointerdown', event => {
      pressedOutside = outside(event);
    });
    dialog.addEventListener('pointerup', event => {
      if (pressedOutside && outside(event)) dialog.close();
    });
  });
}
