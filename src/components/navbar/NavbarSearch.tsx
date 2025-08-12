'use client';
import { Autocomplete } from '@mui/material';
import { useRouter } from 'next/navigation';
import routes from '@/constants/routes';
import { useCallback, useMemo, useState } from 'react';
import { useProductSuggestionsAutocomplete } from '@/hooks/queries/useProductSuggestionsAutocomplete';
import { cx } from 'cva';
import NavSearchInput from './NavSearchInput';
import { sameWidthPopperModifer } from '@/utils/popperModifiers';
import {
  ProductsSuggestionsListItem,
  SUGGESTIONS_LIST_TITLES,
  SuggestionListItem,
  SuggestionsListSectionTitle,
} from './SuggestionsLists';
import { useSearchHistoryActions } from '@/hooks/search-history/useSearchHistoryActions';

const NavbarSearch = ({
  showBackdrop,
  hideBackdrop,
}: {
  showBackdrop: () => void;
  hideBackdrop: () => void;
}): JSX.Element => {
  const [search, setSearch] = useState('');
  const { data: autocompleteData } = useProductSuggestionsAutocomplete(search);
  const { markAsHidden } = useSearchHistoryActions();

  const { push } = useRouter();

  const executeSearch = useCallback(
    async (term: string) => {
      // if (term.trim().length === 0 && !selectedId) return;
      //
      // const category = selectedId
      //   ? categories.find((c) => c.id === selectedId)?.name
      //   : null;
      //
      // if (!category) {
      //   push(
      //     routes.SEARCH.INDEX({
      //       q: term,
      //     }),
      //   );
      // } else {
      //   push(
      //     routes.SEARCH.INDEX({
      //       q: term,
      //       category: category,
      //     }),
      //   );
      // }
      push(
        routes.SEARCH.INDEX({
          q: term,
        }),
      );
    },

    [push],
  );

  const options = useMemo(
    () => [
      ...autocompleteData.recent.map((r) => ({
        ...r,
        type: 'recent' as const,
      })),
      ...autocompleteData.suggestions.map((r) => ({
        ...r,
        type: 'suggestion' as const,
      })),
      ...autocompleteData.products.map((r) => ({
        ...r,
        type: 'products' as const,
      })),
    ],
    [
      autocompleteData.products,
      autocompleteData.recent,
      autocompleteData.suggestions,
    ],
  );

  return (
    <form onSubmit={(e) => e.preventDefault()} className="w-full">
      <Autocomplete
        className="flex-1 [&_.MuiAutocomplete-inputRoot]:py-0"
        options={options}
        onOpen={() => showBackdrop()}
        onClose={() => hideBackdrop()}
        getOptionLabel={(option) => {
          if (typeof option === 'string') return option;

          if (option.type === 'products') return option.name;
          return option.keyword;
        }}
        clearOnBlur={false}
        openOnFocus
        freeSolo
        onInputChange={(_, newValue) => {
          setSearch(newValue);
        }}
        inputValue={search}
        value={null}
        onChange={(_, newValue) => {
          if (newValue) {
            let value = '';

            if (typeof newValue === 'string') value = newValue;
            else if (newValue.type === 'products') return setSearch('');
            else value = newValue.keyword;

            setSearch(''); // we clear the search so it can show the suggestions
            executeSearch(value);
          }
        }}
        slotProps={{
          popper: {
            modifiers: [
              {
                name: 'offset',
                options: {
                  offset: [0, 32],
                },
              },
              sameWidthPopperModifer,
            ],
          },
          paper: {
            // Style the paper (the component that holds the list of options)
            className: cx(
              'rounded-lg border-none shadow-[0px_0.501px_6.636px_0px_rgba(0,0,0,0.02),0px_4px_53px_0px_rgba(0,0,0,0.04)] outline-none',
            ),
          },
        }}
        groupBy={(option) => option.type}
        renderGroup={(params) => {
          const groupTitle = params.group as (typeof options)[number]['type'];
          let title = params.group;

          if (groupTitle === 'recent') {
            title = SUGGESTIONS_LIST_TITLES.recent;
          } else if (groupTitle === 'products') {
            title = SUGGESTIONS_LIST_TITLES.products;
          } else if (groupTitle === 'suggestion') {
            title = SUGGESTIONS_LIST_TITLES.suggestions(
              autocompleteData.suggestions.length,
            );
          }

          return (
            <li key={params.key}>
              <ul
                className={
                  groupTitle === 'products' ? 'flex flex-col gap-2' : undefined
                }
              >
                <SuggestionsListSectionTitle>
                  {title}
                </SuggestionsListSectionTitle>
                {params.children}
              </ul>
            </li>
          );
        }}
        ListboxProps={{
          className: 'space-y-4 p-0 py-4 max-h-[70vh]',
        }}
        renderOption={(props, option, state) => {
          if (option.type === 'products') {
            return (
              <ProductsSuggestionsListItem
                product={option}
                {...props}
                handleClose={() => setSearch('')}
              />
            );
          }

          if (option.type === 'recent') {
            return (
              <SuggestionListItem
                result={option}
                search={state.inputValue}
                handleClose={() => setSearch('')}
                onClear={async (e, item) => {
                  e.preventDefault();
                  e.stopPropagation();

                  if (typeof item.id === 'string') return;
                  await markAsHidden(item.id);
                }}
                highlight={false}
                {...props}
              />
            );
          }

          if (option.type === 'suggestion')
            return (
              <SuggestionListItem
                result={option}
                highlight={true}
                search={state.inputValue}
                handleClose={() => setSearch('')}
                {...props}
              />
            );

          console.error('Unknown option type', option);

          return null;
        }}
        clearIcon={false}
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        renderInput={({ InputLabelProps, ...params }) => {
          delete params.InputProps.endAdornment;
          return <NavSearchInput {...params} variant="desktop" />;
        }}
      />
    </form>
  );
};

export default NavbarSearch;
