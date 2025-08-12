'use client';
import { useCallback, useState } from 'react';
import NextImage from 'next/image';
import { ModalCardContainer, ModalContainer } from '@/ui-kit/containers';
import { ContainedButton } from '@/ui-kit/buttons';
import { useDropzone } from 'react-dropzone';
import { deleteEditorAsset, uploadEditorAsset } from '@/services/API/editor';
import { useEditorAssets } from '@/hooks/queries/editor/useEditorAssets';
import { IconButton, Typography } from '@mui/material';
import { Trash } from '@phosphor-icons/react';
import { mutate } from 'swr';
import { EDITOR } from '@/constants/api';
import { useAssetsManagerContext } from '../../context/assetsManagerContext';
import { handleRequestError } from '@/lib/request-error';
import { Skeleton } from '@/ui-kit/skeleton';
import { Tooltip } from '@/ui-kit/tooltips';

const AssetsManager = () => {
  const { open, onClose, onSelect } = useAssetsManagerContext();

  const [loadingDrop, setLoadingDrop] = useState(false);
  const [loadingDelete, setLoadingDelete] = useState(false);
  const { data, isLoading } = useEditorAssets({
    active: !!open,
  });
  // const isLoading = true;

  const handleMutate = () => mutate(EDITOR.ASSETS.LIST);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;
    setLoadingDrop(true);
    try {
      await uploadEditorAsset(acceptedFiles[0]);
      await handleMutate();
    } catch (error) {
      handleRequestError(error);
    } finally {
      setLoadingDrop(false);
    }
  }, []);

  const handleDelete = async (id: number) => {
    setLoadingDelete(true);
    try {
      await deleteEditorAsset(id);
      await handleMutate();
    } catch (error) {
      handleRequestError(error);
    } finally {
      setLoadingDelete(false);
    }
  };

  const { getInputProps, getRootProps } = useDropzone({
    noDrag: true,
    onDrop,
    accept: {
      'image/*': [],
    },
    maxFiles: 1,
    maxSize: 1024 * 1024 * 10, // 10MB
  });

  return (
    <ModalContainer open={open} onClose={onClose} fullWidth>
      <ModalCardContainer>
        <div className="flex flex-col gap-8">
          <div className="flex items-center justify-between">
            <Typography className="text-lg font-semibold">
              Select Image
            </Typography>
            <form>
              <input {...getInputProps()} />
              <ContainedButton loading={loadingDrop} {...getRootProps()}>
                Upload
              </ContainedButton>
            </form>
          </div>

          {!data?.results?.length && !isLoading && (
            <Typography className="text-center text-base text-text-primary">
              No images found. Please upload one.
            </Typography>
          )}

          <div className="grid gap-2 md:grid-cols-3 lg:grid-cols-4">
            {isLoading &&
              Array(5)
                .fill(undefined)
                .map((_, i) => (
                  <Skeleton
                    key={i}
                    className="h-[100px] w-full"
                    variant="rounded"
                  />
                ))}
            {!!data?.results?.length &&
              !isLoading &&
              data.results.map((a) =>
                a.attachment ? (
                  <div
                    key={a.id}
                    className="flex flex-col overflow-hidden rounded-sm border border-[#EAECF4]"
                  >
                    <div className="group relative block h-[100px] w-full">
                      <NextImage
                        fill
                        src={a.attachment.url}
                        alt={a.attachment.originalName}
                        className="object-cover"
                      />
                      <div
                        className="absolute left-0 top-0 flex h-full w-full cursor-pointer items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100"
                        onClick={() => onSelect(a.attachment)}
                      >
                        <ContainedButton>Select</ContainedButton>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 p-1">
                      <Typography
                        className="overflow-hidden text-ellipsis whitespace-nowrap text-xs"
                        title={a.attachment.originalName}
                      >
                        {a.attachment.originalName}
                      </Typography>
                      <Tooltip title="Delete">
                        <span>
                          <IconButton
                            size="small"
                            disabled={loadingDelete}
                            onClick={() => handleDelete(a.id)}
                          >
                            <Trash size={14} />
                          </IconButton>
                        </span>
                      </Tooltip>
                    </div>
                  </div>
                ) : null,
              )}
          </div>
        </div>
      </ModalCardContainer>
    </ModalContainer>
  );
};

export default AssetsManager;
