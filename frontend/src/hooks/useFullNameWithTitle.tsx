import { UserDataType } from '@/context/types';

type Props = {
  user: UserDataType;
};

const useGetFullNameWithTitle = ({ user }: Props) => {
  const { title, firstName, lastName } = user?.account || {};

  return { fullName: `${title ?? ''}${firstName ?? ''} ${lastName ?? ''}`.trim() };
};

export default useGetFullNameWithTitle;
