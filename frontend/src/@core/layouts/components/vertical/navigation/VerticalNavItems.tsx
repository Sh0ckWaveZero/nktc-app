// ** Types Import
import { Settings } from '@/@core/context/settingsContext';
import { NavLink, NavGroup, NavSectionTitle, VerticalNavItemsType } from '@/@core/layouts/types';
import { getNavItemKey } from '@/@core/layouts/utils';

// ** Custom Menu Components
import VerticalNavLink from './VerticalNavLink';
import VerticalNavGroup from './VerticalNavGroup';
import VerticalNavSectionTitle from './VerticalNavSectionTitle';

interface Props {
  parent?: NavGroup;
  navHover?: boolean;
  settings: Settings;
  navVisible?: boolean;
  groupActive: string[];
  isSubToSub?: NavGroup;
  currentActiveGroup: string[];
  navigationBorderWidth: number;
  verticalNavItems?: VerticalNavItemsType;
  saveSettings: (values: Settings) => void;
  setGroupActive: (value: string[]) => void;
}

const resolveNavItemComponent = (item: NavGroup | NavLink | NavSectionTitle) => {
  if ((item as NavSectionTitle).sectionTitle) return VerticalNavSectionTitle;
  if ((item as NavGroup).children) return VerticalNavGroup;

  return VerticalNavLink;
};

const VerticalNavItems = (props: Props) => {
  // ** Props
  const { verticalNavItems } = props;

  const RenderMenuItems = verticalNavItems?.map((item: NavGroup | NavLink | NavSectionTitle) => {
    const TagName: any = resolveNavItemComponent(item);

    return <TagName {...props} item={item} key={getNavItemKey(item)} />;
  });

  return <>{RenderMenuItems}</>;
};

export default VerticalNavItems;
