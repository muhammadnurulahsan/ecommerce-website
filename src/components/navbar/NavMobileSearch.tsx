import { useState } from 'react';
// import NavIconBtn from './NavIconBtn';
import { useRouter } from 'next/navigation';
import routes from '@/constants/routes';
import dynamic from 'next/dynamic';
import { LoadingBackdrop } from '@/ui-kit/backdrops';
import NavSearchInput from './NavSearchInput';

const SearchDialog = dynamic(() => import('./SearchDialog'), {
  loading: () => <LoadingBackdrop open={true} />,
});

const NavMobileSearch = () => {
  const [openSearch, setOpenSearch] = useState({
    first: false,
    open: false,
  });

  const router = useRouter();

  const onSearch = (value: string) => {
    router.push(
      routes.SEARCH.INDEX({
        q: value,
      }),
    );
    onCloseSearch();
  };

  const onCloseSearch = () => {
    setOpenSearch((prev) => ({ ...prev, open: false }));
  };

  return (
    <>
      {openSearch.first && (
        <SearchDialog
          open={openSearch.open}
          onClose={onCloseSearch}
          onSearch={onSearch}
        />
      )}
      <NavSearchInput
        variant="mobile"
        InputProps={{
          onFocus: () => {
            setOpenSearch((prev) => ({ ...prev, first: true, open: true }));
          },
        }}
      />
    </>
  );
};

export default NavMobileSearch;
