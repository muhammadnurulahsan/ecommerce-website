import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import {
  Active,
  Announcements,
  closestCenter,
  CollisionDetection,
  DragOverlay,
  DndContext,
  DropAnimation,
  KeyboardSensor,
  KeyboardCoordinateGetter,
  Modifiers,
  MouseSensor,
  MeasuringConfiguration,
  PointerActivationConstraint,
  ScreenReaderInstructions,
  TouchSensor,
  UniqueIdentifier,
  useSensor,
  useSensors,
  defaultDropAnimationSideEffects,
  DraggableSyntheticListeners,
  DraggableAttributes,
} from '@dnd-kit/core';
import {
  useSortable,
  SortableContext,
  sortableKeyboardCoordinates,
  SortingStrategy,
  rectSortingStrategy,
  AnimateLayoutChanges,
  NewIndexGetter,
} from '@dnd-kit/sortable';
import type { Transform } from '@dnd-kit/utilities';
import { CSS } from '@dnd-kit/utilities';

export type SortableItem<T> = T extends { id: UniqueIdentifier }
  ? T
  : UniqueIdentifier;

export interface SortableProps<
  T extends { id: UniqueIdentifier } | UniqueIdentifier,
> {
  activationConstraint?: PointerActivationConstraint;
  animateLayoutChanges?: AnimateLayoutChanges;
  adjustScale?: boolean;
  collisionDetection?: CollisionDetection;
  coordinateGetter?: KeyboardCoordinateGetter;
  // Container?: any; // To-do: Fix me
  dropAnimation?: DropAnimation | null;
  getNewIndex?: NewIndexGetter;
  items: SortableItem<T>[];
  measuring?: MeasuringConfiguration;
  modifiers?: Modifiers;
  renderItem(args: {
    dragOverlay: boolean;
    dragging?: boolean;
    sorting?: boolean;
    index: number;
    listeners?: DraggableSyntheticListeners;
    attributes?: DraggableAttributes;
    ref?: (node: HTMLElement | null) => void;
    active?: Active | null;
    // style: React.CSSProperties | undefined;
    transform?: Transform | null;
    style: React.CSSProperties | undefined;
    item: SortableItem<T>;
    handleProps?: {
      ref: (node: HTMLElement | null) => void;
    };
  }): React.ReactElement;
  reorderItems: (
    array: SortableItem<T>[],
    from: number,
    to: number,
  ) => T[] | void;
  strategy?: SortingStrategy;
  // style?: React.CSSProperties;
  useDragOverlay?: boolean;
  // getItemStyles?(args: {
  //   id: UniqueIdentifier;
  //   index: number;
  //   isSorting: boolean;
  //   isDragOverlay: boolean;
  //   overIndex: number;
  //   isDragging: boolean;
  // }): React.CSSProperties;
  // wrapperStyle?(args: {
  //   active: Pick<Active, 'id'> | null;
  //   index: number;
  //   isDragging: boolean;
  //   id: UniqueIdentifier;
  // }): React.CSSProperties;
  isDisabled?(item: SortableItem<T>): boolean;
}

interface SortableItemProps<
  T extends { id: UniqueIdentifier } | UniqueIdentifier,
> {
  animateLayoutChanges?: AnimateLayoutChanges;
  disabled?: boolean;
  getNewIndex?: NewIndexGetter;
  item: UniqueIdentifier | { id: UniqueIdentifier };
  index: number;
  useDragOverlay?: boolean;
  onRemove?(id: UniqueIdentifier): void;
  renderItem: SortableProps<T>['renderItem'];
}

const screenReaderInstructions: ScreenReaderInstructions = {
  draggable: `
    To pick up a sortable item, press the space bar.
    While sorting, use the arrow keys to move the item.
    Press space again to drop the item in its new position, or press escape to cancel.
  `,
};

const dropAnimationConfig: DropAnimation = {
  sideEffects: defaultDropAnimationSideEffects({
    styles: {
      active: {
        opacity: '0.5',
      },
    },
  }),
};

export const Sortable = <
  T extends { id: UniqueIdentifier } | UniqueIdentifier,
>({
  activationConstraint,
  animateLayoutChanges,
  adjustScale = false,
  // Container = List,
  collisionDetection = closestCenter,
  coordinateGetter = sortableKeyboardCoordinates,
  dropAnimation = dropAnimationConfig,
  // getItemStyles = () => ({}),
  getNewIndex,
  // itemCount = 16,
  items,
  isDisabled = () => false,
  measuring,
  modifiers,
  // removable,
  renderItem,
  reorderItems,
  strategy = rectSortingStrategy,
  // style,
  useDragOverlay = true, // wrapperStyle = () => ({}),
}: SortableProps<T>) => {
  const [activeId, setActiveId] = useState<UniqueIdentifier | null>(null);
  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint,
    }),
    useSensor(TouchSensor, {
      activationConstraint,
    }),
    useSensor(KeyboardSensor, {
      // Disable smooth scrolling in Cypress automated tests
      scrollBehavior:
        typeof window !== 'undefined' && 'Cypress' in window
          ? 'auto'
          : undefined,
      coordinateGetter,
    }),
  );
  const isFirstAnnouncement = useRef(true);
  const getIndex = (id: UniqueIdentifier) =>
    items.findIndex((item) =>
      typeof item === 'object' ? item.id === id : item === id,
    );
  const getPosition = (id: UniqueIdentifier) => getIndex(id) + 1;
  const activeIndex = activeId ? getIndex(activeId) : -1;
  // const handleRemove = removable
  //   ? (id: UniqueIdentifier) => setItems(items.filter((item) => item !== id))
  //   : undefined;
  const announcements: Announcements = {
    onDragStart({ active: { id } }) {
      return `Picked up sortable item ${String(
        id,
      )}. Sortable item ${id} is in position ${getPosition(id)} of ${
        items.length
      }`;
    },
    onDragOver({ active, over }) {
      // In this specific use-case, the picked up item's `id` is always the same as the first `over` id.
      // The first `onDragOver` event therefore doesn't need to be announced, because it is called
      // immediately after the `onDragStart` announcement and is redundant.
      if (isFirstAnnouncement.current === true) {
        isFirstAnnouncement.current = false;
        return;
      }

      if (over) {
        return `Sortable item ${
          active.id
        } was moved into position ${getPosition(over.id)} of ${items.length}`;
      }

      return;
    },
    onDragEnd({ active, over }) {
      if (over) {
        return `Sortable item ${
          active.id
        } was dropped at position ${getPosition(over.id)} of ${items.length}`;
      }

      return;
    },
    onDragCancel({ active: { id } }) {
      return `Sorting was cancelled. Sortable item ${id} was dropped and returned to position ${getPosition(
        id,
      )} of ${items.length}.`;
    },
  };

  useEffect(() => {
    if (!activeId) {
      isFirstAnnouncement.current = true;
    }
  }, [activeId]);

  return (
    <DndContext
      accessibility={{
        announcements,
        screenReaderInstructions,
      }}
      sensors={sensors}
      collisionDetection={collisionDetection}
      onDragStart={({ active }) => {
        if (!active) {
          return;
        }

        setActiveId(active.id);
      }}
      onDragEnd={({ over }) => {
        setActiveId(null);

        if (over) {
          const overIndex = getIndex(over.id);
          if (activeIndex !== overIndex) {
            reorderItems(items, activeIndex, overIndex);
          }
        }
      }}
      onDragCancel={() => setActiveId(null)}
      measuring={measuring}
      modifiers={modifiers}
    >
      <SortableContext items={items} strategy={strategy}>
        {items.map((item, index) => {
          return (
            <SortableItem
              key={typeof item === 'object' ? item.id : item}
              disabled={isDisabled(item)}
              useDragOverlay={useDragOverlay}
              renderItem={renderItem}
              index={index}
              item={item}
              getNewIndex={getNewIndex}
              animateLayoutChanges={animateLayoutChanges}
              // onRemove={handleRemove}
            />
          );
        })}
      </SortableContext>
      <>
        {useDragOverlay && typeof document !== 'undefined'
          ? createPortal(
              <DragOverlay
                adjustScale={adjustScale}
                dropAnimation={dropAnimation}
              >
                {activeId
                  ? renderItem({
                      dragOverlay: true,
                      item: items[activeIndex] as SortableItem<T>,
                      index: activeIndex,
                      style: undefined,
                    })
                  : null}
              </DragOverlay>,
              document.body,
            )
          : null}
      </>
    </DndContext>
  );
};

export function SortableItem<
  T extends { id: UniqueIdentifier } | UniqueIdentifier,
>({
  disabled,
  animateLayoutChanges,
  getNewIndex,
  item,
  index,
  // onRemove,
  // style,
  renderItem,
  useDragOverlay, // wrapperStyle,
}: SortableItemProps<T>) {
  const {
    active,
    attributes,
    isDragging,
    isSorting,
    listeners,
    // overIndex,
    setNodeRef,
    setActivatorNodeRef, // it doesn't work for some reason, use listeners
    transform,
    transition,
  } = useSortable({
    id: typeof item === 'object' ? item.id : item,
    animateLayoutChanges,
    disabled,
    getNewIndex,
  });

  return renderItem({
    dragging: isDragging,
    sorting: isSorting,
    dragOverlay: !useDragOverlay && isDragging,
    listeners,
    attributes,
    item: item as SortableItem<T>,
    active,
    ref: setNodeRef,
    transform,
    // onRemove,
    style: {
      transform: CSS.Translate.toString(transform),
      transition,
    },
    index,
    handleProps: { ref: setActivatorNodeRef },
  });
}
