import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';

export const autocompleteHighlight = (
  text: string,
  query: string,
  ops?: Parameters<typeof match>['2'],
) => {
  const matches = match(text, query, {
    insideWords: true,
    ...ops,
  });

  return parse(text, matches);
};
