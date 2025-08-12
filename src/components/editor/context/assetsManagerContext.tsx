import { useState, createContext, ReactNode, useContext } from 'react';
import { Attachment } from '@/types/attachment';
import { useEditor } from '@craftjs/core';
import AssetsManager from '../ui/assets-manager/AssetsManager';
import { set } from '@/utils/specific/set';

export const AssetsManagerContext = createContext<{
  open: boolean;
  onOpen: (propKey: string) => void;
  onClose: () => void;
  onSelect: (asset: Attachment) => void;
}>({
  open: false,
  onOpen: () => null,
  onClose: () => null,
  onSelect: () => null,
});

export const useAssetsManagerContext = () => useContext(AssetsManagerContext);

export const AssetsManagerProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [open, setOpen] = useState(false);
  const [propKey, setPropKey] = useState<string | null>(null);
  const {
    actions: { setProp },
    query,
  } = useEditor();

  const onClose = () => {
    setOpen(false);
  };

  return (
    <AssetsManagerContext.Provider
      value={{
        open,
        onOpen: (propKey) => {
          setOpen(true);
          setPropKey(propKey);
        },
        onClose,
        onSelect: (asset) => {
          const selected = query.getEvent('selected').first();
          if (!selected) return;
          if (!propKey) return;
          if (!asset?.url) return;

          setProp(selected, (props) => {
            set(props, propKey, asset.url);
          });

          onClose();
        },
      }}
    >
      {children}
      <AssetsManager />
    </AssetsManagerContext.Provider>
  );
};
