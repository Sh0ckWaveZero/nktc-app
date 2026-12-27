// ** React Imports
import { RefObject, useCallback, useRef } from 'react';

// ** Third Party Imports
import copy from 'clipboard-copy';

interface UseClipboardOptions {
  copiedTimeout?: number;
  onSuccess?: () => void;
  onError?: () => void;
  selectOnCopy?: boolean;
  selectOnError?: boolean;
}

interface ClipboardAPI {
  readonly copy: (text?: string | any) => void;
  readonly target: RefObject<any>;
}

const isInputLike = (node: any): node is HTMLInputElement | HTMLTextAreaElement => {
  return node && (node.nodeName === 'TEXTAREA' || node.nodeName === 'INPUT');
};

const useClipboard = ({
  onSuccess,
  onError,
  selectOnCopy = false,
  selectOnError = true,
}: UseClipboardOptions = {}): ClipboardAPI => {
  const targetRef = useRef<HTMLTextAreaElement | HTMLInputElement>(null);

  const copyHandler = useCallback(
    (text?: string | HTMLElement) => {
      const content = typeof text === 'string' ? text : targetRef.current?.value;
      if (content === undefined) return;

      const selectTarget = () => {
        if (isInputLike(targetRef.current)) {
          targetRef.current.select();
        }
      };

      copy(content)
        .then(() => {
          onSuccess?.();
          if (selectOnCopy) selectTarget();
        })
        .catch(() => {
          onError?.();
          if (selectOnError) selectTarget();
        });
    },
    [onSuccess, onError, selectOnCopy, selectOnError],
  );

  return {
    copy: copyHandler,
    target: targetRef,
  };
};

export default useClipboard;
