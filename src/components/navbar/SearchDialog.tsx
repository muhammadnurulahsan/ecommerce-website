import {
  ReactElement,
  Ref,
  forwardRef,
  useState,
  useRef,
  useEffect,
  FormEvent,
} from 'react';
import { Box, ButtonBase, Dialog, Slide } from '@mui/material';
import { TransitionProps } from '@mui/material/transitions';
import { FormInput, FormInputProps } from '@/ui-kit/inputs';
import { useProductSuggestionsAutocomplete } from '@/hooks/queries/useProductSuggestionsAutocomplete';
import { CaretLeft, X, MagnifyingGlass } from '@phosphor-icons/react/dist/ssr';
import { IconButton } from '@/ui-kit/buttons';
import { useNavigationEvent } from '@/hooks/useNavigationEvent';
import {
  ProductsSuggestionsList,
  RecentSearchesSuggestionsList,
  SUGGESTIONS_LIST_TITLES,
  SuggestionList,
} from './SuggestionsLists';

interface SearchDialogProps {
  initialSearch?: string;
  open: boolean;
  onClose: () => void;
  onSearch: (search: string) => void;
}

const Transition = forwardRef(function Transition(
  props: TransitionProps & {
    children: ReactElement;
  },
  ref: Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const SearchInput = forwardRef<
  HTMLInputElement,
  FormInputProps & {
    onClear?: () => void;
  }
>(({ onClear, ...props }, ref) => {
  return (
    <FormInput
      sx={{
        margin: '0 8px 0 12px',
        flex: 1,
        borderRadius: '4px',
        background: '#F6F9FF',
        border: 0,
      }}
      type="search"
      hideLabel
      startAdornment={
        <Box
          component="span"
          sx={{
            color: '#C5CCDE',
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <MagnifyingGlass size={20} />
        </Box>
      }
      startAdornmentProps={{
        disablePointerEvents: true,
      }}
      endAdornment={
        <ButtonBase
          sx={{
            color: '#96A2C1',
            display: 'flex',
            alignItems: 'center',
            padding: '4px',
            borderRadius: '50%',
          }}
          onClick={onClear}
          focusRipple
        >
          <X size={16} />
        </ButtonBase>
      }
      endAdornmentProps={{
        sx: {
          paddingRight: '8px !important',
        },
      }}
      ref={ref}
      {...props}
    />
  );
});

SearchInput.displayName = 'SearchInput';

const SearchDialog = ({
  initialSearch,
  open,
  onClose,
  onSearch,
}: SearchDialogProps): JSX.Element => {
  const [search, setSearch] = useState('');
  const { data: autocompleteData } = useProductSuggestionsAutocomplete(search);
  const searchRef = useRef<HTMLInputElement>(null);

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSearch(search);
  };

  useEffect(() => {
    if (initialSearch) {
      setSearch(initialSearch);
    }
  }, [initialSearch]);

  useNavigationEvent(() => onClose());

  useEffect(() => {
    if (!open) return;
    // autoFocus causes issues on ios
    const timeout = setTimeout(() => {
      searchRef?.current?.focus();
    }, 100);

    return () => {
      clearTimeout(timeout);
    };
  }, [open]);

  return (
    <Dialog
      fullScreen
      open={open}
      onClose={onClose}
      TransitionComponent={Transition}
      disableRestoreFocus
    >
      <form onSubmit={handleSearch} className="sticky top-0 w-full">
        <FormInput
          id="search-products"
          label="Search Products"
          placeholder="Search"
          onChange={(e) => setSearch(e.target.value)}
          hideLabel
          InputProps={{
            classes: {
              root: 'border-0 toolbar text-base/normal bg-grey-light',
              input:
                'text-base/normal text-text-secondary placeholder:text-text-secondary',
            },
          }}
          startAdornment={
            <IconButton
              className="p-0"
              aria-label="Clear search"
              onClick={onClose}
            >
              <CaretLeft size={24} className="text-text-primary" />
            </IconButton>
          }
          endAdornment={
            search ? (
              <IconButton
                className="p-0"
                aria-label="Clear search"
                onClick={() => setSearch('')}
              >
                <X size={24} className="text-text-primary" weight="bold" />
              </IconButton>
            ) : null
          }
          value={search}
          inputProps={{
            autoComplete: 'off',
          }}
          ref={searchRef}
        />
      </form>
      <ul className="m-0 list-none space-y-4 p-0 py-4">
        {!!autocompleteData.recent.length && (
          <li>
            <RecentSearchesSuggestionsList
              items={autocompleteData.recent}
              search={search}
              handleClose={onClose}
            />
          </li>
        )}
        {!!autocompleteData.suggestions.length && (
          <li>
            <SuggestionList
              title={SUGGESTIONS_LIST_TITLES.suggestions(
                autocompleteData.suggestions.length,
              )}
              results={autocompleteData.suggestions}
              search={search}
              handleClose={onClose}
            />
          </li>
        )}

        {!!autocompleteData.products.length && (
          <li>
            <ProductsSuggestionsList
              products={autocompleteData.products}
              handleClose={onClose}
            />
          </li>
        )}
      </ul>
    </Dialog>
  );
};

export default SearchDialog;
