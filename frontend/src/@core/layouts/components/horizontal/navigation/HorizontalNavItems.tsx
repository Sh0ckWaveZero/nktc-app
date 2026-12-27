// ** Types
import { HorizontalNavItemsType, NavGroup, NavLink } from '@/@core/layouts/types';
import { getNavItemKey } from '@/@core/layouts/utils';

// ** Custom Navigation Components
import HorizontalNavLink from './HorizontalNavLink';
import HorizontalNavGroup from './HorizontalNavGroup';

interface Props {
  hasParent?: boolean;
  horizontalNavItems?: HorizontalNavItemsType;
}
const resolveComponent = (item: NavGroup | NavLink) => {
  if ((item as NavGroup).children) return HorizontalNavGroup;

  return HorizontalNavLink;
};

const HorizontalNavItems = (props: Props) => {
  const RenderMenuItems = props.horizontalNavItems?.map((item: NavGroup | NavLink) => {
    const TagName: any = resolveComponent(item);

    return <TagName {...props} key={getNavItemKey(item)} item={item} />;
  });

  return <>{RenderMenuItems}</>;
};

export default HorizontalNavItems;
