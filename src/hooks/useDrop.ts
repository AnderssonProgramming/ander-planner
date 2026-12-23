import { DragEvent, useState } from 'react';

export const TASK_MIME = 'application/x-ander-task';

/** Makes an element accept dragged tasks. */
export function useDrop(onDropTask: (id: string) => void) {
  const [over, setOver] = useState(false);
  const accepts = (e: DragEvent) => e.dataTransfer.types.includes(TASK_MIME);
  return {
    over,
    props: {
      onDragOver: (e: DragEvent) => {
        if (!accepts(e)) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        setOver(true);
      },
      onDragLeave: (e: DragEvent) => {
        if (!(e.currentTarget as Node).contains(e.relatedTarget as Node | null)) setOver(false);
      },
      onDrop: (e: DragEvent) => {
        setOver(false);
        const id = e.dataTransfer.getData(TASK_MIME);
        if (!id) return;
        e.preventDefault();
        onDropTask(id);
      },
    },
  };
}
