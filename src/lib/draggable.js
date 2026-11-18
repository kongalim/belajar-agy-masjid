/**
 * Svelte Action to make modal dialogs draggable by clicking and dragging their header.
 */
export function draggable(node) {
  let isDragging = false;
  let currentX = 0;
  let currentY = 0;
  let initialX = 0;
  let initialY = 0;
  let xOffset = 0;
  let yOffset = 0;

  const header = node.querySelector('.modal-header, .drag-handle, h3') || node;
  header.style.cursor = 'grab';
  header.setAttribute('title', 'Geser / Tahan untuk memindahkan posisi pop-up');

  function dragStart(e) {
    // Don't drag if clicking buttons, inputs, selects, close icon, etc.
    if (e.target.closest('button, input, select, textarea, a, .btn-close, label')) {
      return;
    }

    const clientX = e.type === 'touchstart' ? e.touches[0].clientX : e.clientX;
    const clientY = e.type === 'touchstart' ? e.touches[0].clientY : e.clientY;

    initialX = clientX - xOffset;
    initialY = clientY - yOffset;
    isDragging = true;
    header.style.cursor = 'grabbing';
  }

  function dragEnd() {
    initialX = currentX;
    initialY = currentY;
    isDragging = false;
    header.style.cursor = 'grab';
  }

  function drag(e) {
    if (!isDragging) return;
    
    // Prevent default touch scrolling when dragging modal
    if (e.cancelable) e.preventDefault();

    const clientX = e.type === 'touchmove' ? e.touches[0].clientX : e.clientX;
    const clientY = e.type === 'touchmove' ? e.touches[0].clientY : e.clientY;

    currentX = clientX - initialX;
    currentY = clientY - initialY;

    xOffset = currentX;
    yOffset = currentY;

    node.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
  }

  header.addEventListener('mousedown', dragStart);
  window.addEventListener('mouseup', dragEnd);
  window.addEventListener('mousemove', drag);

  header.addEventListener('touchstart', dragStart, { passive: false });
  window.addEventListener('touchend', dragEnd);
  window.addEventListener('touchmove', drag, { passive: false });

  return {
    destroy() {
      header.removeEventListener('mousedown', dragStart);
      window.removeEventListener('mouseup', dragEnd);
      window.removeEventListener('mousemove', drag);

      header.removeEventListener('touchstart', dragStart);
      window.removeEventListener('touchend', dragEnd);
      window.removeEventListener('touchmove', drag);
    }
  };
}
