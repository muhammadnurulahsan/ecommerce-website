import {
  useEditorReturnType,
  Node,
  WithoutPrivateActions,
} from '@craftjs/core';
import { getRandomId } from '@craftjs/utils';
import { DeviceValue, StylePropKey } from '../types';
import { BoxProps } from '../components/basic/Box';

export const removeContentEditableSpecialChars = (str: string) => {
  return str.replace(/<[^>]*(>|$)|&nbsp;|&zwnj;|&raquo;|&laquo;|&gt;/g, '');
};

export const getEditorFromLocalStorage = async (): Promise<string | null> => {
  const data = localStorage.getItem('editor');

  return data ? await decompressEditor(data) : null;
};

export const deleteEditorFromLocalStorage = () => {
  localStorage.removeItem('editor');
};

export const decompressEditor = async (data: string) => {
  const lz = (await import('lzutf8')).default;
  return lz.decompress(lz.decodeBase64(data));
};
export const compressEditor = async (data: string) => {
  const lz = (await import('lzutf8')).default;
  return lz.encodeBase64(lz.compress(data));
};

const getCloneTree = (
  idToClone: string,
  query: useEditorReturnType['query'],
) => {
  const tree = query.node(idToClone).toNodeTree();
  const newNodes: Record<string, Node> = {};

  const changeNodeId = (node: Node, newParentId?: string) => {
    const randomNodeId = getRandomId();
    const childNodes = node.data.nodes.map((childId) =>
      changeNodeId(tree.nodes[childId], randomNodeId),
    );
    const linkedNodes = Object.keys(node.data.linkedNodes).reduce(
      (accum, id) => {
        const newNodeId = changeNodeId(
          tree.nodes[node.data.linkedNodes[id]],
          randomNodeId,
        );
        return {
          ...accum,
          [id]: newNodeId,
        };
      },
      {},
    );

    const tmpNode = {
      ...node,
      id: randomNodeId,
      data: {
        ...node.data,
        parent: newParentId || node.data.parent,
        nodes: childNodes,
        linkedNodes,
      },
    };
    const freshnode = query.parseFreshNode(tmpNode).toNode();
    newNodes[randomNodeId] = freshnode;
    return randomNodeId;
  };

  const rootNodeId = changeNodeId(tree.nodes[tree.rootNodeId]);
  return {
    rootNodeId,
    nodes: newNodes,
  };
};

export const cloneTree = (
  { id, parent }: { parent: string; id: string },
  query: useEditorReturnType['query'],
  actions: WithoutPrivateActions<null>,
) => {
  const parentNode = query.node(parent).get();
  const indexToAdd = parentNode.data.nodes.indexOf(id);
  const tree = getCloneTree(id, query); // id is the node id
  actions.addNodeTree(tree, parentNode.id, indexToAdd + 1);
};

type ResponsiveStyleKeyResult = `${keyof Pick<
  Required<BoxProps>,
  'responsiveStyles'
>}.${DeviceValue}.${StylePropKey}`;

export const getResponsiveStyleKeyFromProps = (
  key: DeviceValue,
  prop: StylePropKey,
): ResponsiveStyleKeyResult => {
  return `responsiveStyles.${key}.${prop}`;
};

export const getResponsiveStyleKeyFromStyles = (
  key: DeviceValue,
  prop: StylePropKey,
): `${DeviceValue}.${StylePropKey}` => {
  return `${key}.${prop}`;
};
