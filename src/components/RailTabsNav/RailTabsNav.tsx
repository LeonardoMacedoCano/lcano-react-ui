import { useCallback, useEffect, useRef, useState, type ElementType, type MouseEvent as ReactMouseEvent, type ReactNode } from 'react';
import styled, { css } from 'styled-components';
import { focusRing, getOnColor } from '../../utils';

export interface RailTabsNavSubItem {
  id: string;
  label: string;
  active?: boolean;
  onClick: () => void;
}

interface RailTabsNavItemShared {
  id: string;
  icon: ReactNode;
  label: string;
  active?: boolean;
  /** `'end'` pins the item, and the ones after it, to the bottom of the rail. No effect in the tab bar. */
  placement?: 'end';
}

export interface RailTabsNavActionItem extends RailTabsNavItemShared {
  onClick: () => void;
  submenu?: never;
  href?: never;
  disabled?: boolean;
}

/** Only goes somewhere: a real link, which can be opened in a new tab. */
export interface RailTabsNavLinkItem extends RailTabsNavItemShared {
  href: string;
  onClick?: () => void;
  submenu?: never;
}

export interface RailTabsNavSubmenuItem extends RailTabsNavItemShared {
  onClick?: never;
  submenu: RailTabsNavSubItem[];
  href?: never;
}

export interface RailTabsNavActionSubmenuItem extends RailTabsNavItemShared {
  onClick: () => void;
  submenu: RailTabsNavSubItem[];
  href?: never;
}

export type RailTabsNavItem =
  | RailTabsNavActionItem
  | RailTabsNavLinkItem
  | RailTabsNavSubmenuItem
  | RailTabsNavActionSubmenuItem;

/** Any CSS color. What is left out keeps the default look. */
export interface RailTabsNavColors {
  background?: string;
  border?: string;
  text?: string;
  hoverBackground?: string;
  activeBackground?: string;
  activeText?: string;
}

export interface RailTabsNavProps {
  items: RailTabsNavItem[];
  compactBelow?: string;
  denseBelow?: string;
  ariaLabel?: string;
  colors?: RailTabsNavColors;
  /** Shows the label under the icon in the rail too. */
  showRailLabels?: boolean;
  /** Font size of the labels, shown as written instead of in uppercase. Use `rem` to follow the user's text size. */
  labelSize?: string;
  railWidth?: string;
  /** Width of the rail below `denseBelow`. Default: the same as `railWidth`. */
  denseRailWidth?: string;
  tabsHeight?: string;
  /** Keeps the tab bar above the home indicator of phones (needs `viewport-fit=cover` in the page). */
  safeArea?: boolean;
  /** Receives `href`. Use it to plug the link of your router. */
  linkComponent?: ElementType;
}

const DEFAULT_COMPACT_BELOW = '700px';
const DEFAULT_DENSE_BELOW = '500px';
const DEFAULT_RAIL_WIDTH = '76px';
const DEFAULT_TABS_HEIGHT = '64px';

const getSubmenu = (item: RailTabsNavItem): RailTabsNavSubItem[] | undefined => {
  const submenu = (item as { submenu?: RailTabsNavSubItem[] }).submenu;
  return submenu && submenu.length > 0 ? submenu : undefined;
};

const runAction = (item: RailTabsNavItem): void => {
  const action = (item as { onClick?: () => void }).onClick;
  if (typeof action === 'function') action();
};

const RailTabsNav = ({
  items,
  compactBelow = DEFAULT_COMPACT_BELOW,
  denseBelow = DEFAULT_DENSE_BELOW,
  ariaLabel = 'Navigation',
  colors = {},
  showRailLabels = false,
  labelSize,
  railWidth = DEFAULT_RAIL_WIDTH,
  denseRailWidth = railWidth,
  tabsHeight = DEFAULT_TABS_HEIGHT,
  safeArea = false,
  linkComponent = 'a',
}: RailTabsNavProps) => {
  const [openId, setOpenId] = useState<string | null>(null);
  const [anchorTop, setAnchorTop] = useState(16);

  const railRef = useRef<HTMLElement>(null);
  const tabsRef = useRef<HTMLElement>(null);
  const submenuRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => setOpenId(null), []);

  const openItem = openId
    ? items.find((item) => item.id === openId && getSubmenu(item)) ?? null
    : null;
  const openSubmenu = openItem ? getSubmenu(openItem) : undefined;
  const isOpen = !!openItem && !!openSubmenu;

  useEffect(() => {
    if (!isOpen) return;

    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        railRef.current?.contains(target) ||
        tabsRef.current?.contains(target) ||
        submenuRef.current?.contains(target)
      ) {
        return;
      }
      close();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', close);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', close);
    };
  }, [isOpen, close]);

  const handleItemClick = (item: RailTabsNavItem, trigger: HTMLElement) => {
    if (!getSubmenu(item)) {
      setOpenId(null);
      runAction(item);
      return;
    }
    const willOpen = openId !== item.id;
    setAnchorTop(Math.max(8, trigger.getBoundingClientRect().top));
    setOpenId(willOpen ? item.id : null);
    if (willOpen) runAction(item);
  };

  const handleSubItemClick = (subItem: RailTabsNavSubItem) => {
    setOpenId(null);
    subItem.onClick();
  };

  const look: Look = { $colors: colors, $labelSize: labelSize };
  const size: Size = {
    $compactBelow: compactBelow,
    $denseBelow: denseBelow,
    $railWidth: railWidth,
    $denseRailWidth: denseRailWidth,
    $tabsHeight: safeArea ? `calc(${tabsHeight} + env(safe-area-inset-bottom, 0px))` : tabsHeight,
    $safeArea: safeArea,
  };
  const firstAtEnd = items.find((item) => item.placement === 'end');

  /** Same behavior in the rail and in the tab bar: link, or button with an action and/or a submenu. */
  const getItemProps = (item: RailTabsNavItem) => {
    const submenu = getSubmenu(item);
    const isLink = item.href !== undefined;
    return {
      ...look,
      'aria-current': item.active ? ('page' as const) : undefined,
      'aria-haspopup': submenu ? ('menu' as const) : undefined,
      'aria-expanded': submenu ? openId === item.id : undefined,
      $selected: openItem ? item.id === openItem.id : !!item.active,
      onClick: (event: ReactMouseEvent<HTMLElement>) => handleItemClick(item, event.currentTarget),
      ...(isLink
        ? { as: linkComponent, href: item.href }
        : { type: 'button' as const, disabled: (item as RailTabsNavActionItem).disabled }),
    };
  };

  return (
    <>
      <Rail ref={railRef} aria-label={ariaLabel} {...look} {...size}>
        {items.map((item) => (
          <RailButton
            key={item.id}
            {...getItemProps(item)}
            title={showRailLabels ? undefined : item.label}
            aria-label={showRailLabels ? undefined : item.label}
            $hasLabel={showRailLabels}
            $isPushed={item === firstAtEnd}
          >
            <span aria-hidden>{item.icon}</span>
            {showRailLabels && <Label $size={labelSize}>{item.label}</Label>}
          </RailButton>
        ))}
      </Rail>

      <Tabs ref={tabsRef} aria-label={ariaLabel} {...look} {...size}>
        {items.map((item) => (
          <TabButton key={item.id} {...getItemProps(item)}>
            <TabIcon aria-hidden>{item.icon}</TabIcon>
            <Label $size={labelSize}>{item.label}</Label>
          </TabButton>
        ))}
      </Tabs>

      {isOpen && openItem && openSubmenu && (
        <Submenu
          ref={submenuRef}
          role="menu"
          aria-label={openItem.label}
          {...size}
          $anchorTop={anchorTop}
        >
          <SubmenuTitle>{openItem.label}</SubmenuTitle>
          {openSubmenu.map((subItem) => (
            <SubmenuItem
              key={subItem.id}
              type="button"
              role="menuitem"
              aria-current={subItem.active ? 'page' : undefined}
              $active={!!subItem.active}
              onClick={() => handleSubItemClick(subItem)}
            >
              {subItem.label}
            </SubmenuItem>
          ))}
        </Submenu>
      )}
    </>
  );
};

export default RailTabsNav;

interface Look {
  $colors: RailTabsNavColors;
  $labelSize?: string;
}

interface Size {
  $compactBelow: string;
  $denseBelow: string;
  $railWidth: string;
  $denseRailWidth: string;
  $tabsHeight: string;
  $safeArea: boolean;
}

const Rail = styled.nav<Look & Size>`
  display: none;

  @media (min-width: ${({ $compactBelow }) => $compactBelow}) {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    position: fixed;
    top: 0;
    left: 0;
    bottom: 0;
    width: ${({ $railWidth }) => $railWidth};
    padding: 16px 6px;
    overflow-y: auto;
    overflow-x: hidden;
    background-color: ${({ theme, $colors }) => $colors.background ?? theme.colors.black};
    border-right: 1px solid ${({ theme, $colors }) => $colors.border ?? theme.colors.gray};
    z-index: 20;
  }

  @media (min-width: ${({ $compactBelow }) => $compactBelow}) and (max-height: ${({ $denseBelow }) => $denseBelow}) {
    width: ${({ $denseRailWidth }) => $denseRailWidth};
    gap: 4px;
    padding: 8px 6px;
  }
`;

const Tabs = styled.nav<Look & Size>`
  display: flex;
  align-items: center;
  justify-content: space-around;
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  height: ${({ $tabsHeight }) => $tabsHeight};
  ${({ $safeArea }) =>
    $safeArea &&
    css`
      box-sizing: border-box;
      padding-bottom: env(safe-area-inset-bottom, 0px);
    `}
  ${({ $labelSize }) =>
    $labelSize &&
    css`
      box-sizing: border-box;
      gap: 4px;
      padding-left: 6px;
      padding-right: 6px;
    `}
  overflow-x: auto;
  background-color: ${({ theme, $colors }) => $colors.background ?? theme.colors.black};
  border-top: 1px solid ${({ theme, $colors }) => $colors.border ?? theme.colors.gray};
  z-index: 20;

  @media (min-width: ${({ $compactBelow }) => $compactBelow}) {
    display: none;
  }
`;

const itemLook = css<Look & { $selected: boolean }>`
  border: 0;
  border-radius: 8px;
  color: ${({ theme, $selected, $colors }) =>
    $selected
      ? $colors.activeText ?? getOnColor(theme, 'quaternary')
      : $colors.text ?? theme.colors.white};
  background-color: ${({ theme, $selected, $colors }) =>
    $selected ? $colors.activeBackground ?? theme.colors.quaternary : 'transparent'};
  text-decoration: none;
  transition: background-color 0.15s ease;
  ${focusRing}

  &:hover:not(:disabled) {
    background-color: ${({ theme, $selected, $colors }) =>
      $selected
        ? $colors.activeBackground ?? theme.colors.quaternary
        : $colors.hoverBackground ?? theme.colors.secondary};
  }

  &:disabled {
    opacity: 0.45;
    cursor: default;
  }
`;

const RailButton = styled.button<Look & { $selected: boolean; $hasLabel: boolean; $isPushed: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 100%;
  padding: 10px 4px;
  font-size: 22px;
  line-height: 1;
  ${({ $isPushed }) => $isPushed && 'margin-top: auto;'}
  ${({ $hasLabel }) =>
    $hasLabel &&
    css`
      box-sizing: border-box;
      flex-direction: column;
      gap: 4px;
      min-height: 48px;
      padding: 6px 4px;
      font-family: inherit;
    `}
  ${itemLook}
`;

const TabButton = styled.button<Look & { $selected: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  flex-shrink: 0;
  min-width: 48px;
  padding: 8px 4px;
  ${({ $labelSize }) =>
    $labelSize &&
    css`
      box-sizing: border-box;
      flex: 1 0 auto;
      min-height: 48px;
      font-family: inherit;
    `}
  ${itemLook}
`;

const TabIcon = styled.span`
  font-size: 20px;
  line-height: 1;
`;

const Label = styled.span<{ $size?: string }>`
  font-size: ${({ $size }) => $size ?? '9px'};
  font-weight: 700;
  letter-spacing: 0.02em;
  text-transform: ${({ $size }) => ($size ? 'none' : 'uppercase')};
  line-height: ${({ $size }) => ($size ? 1.1 : 1)};
  white-space: nowrap;
`;

const Submenu = styled.div<Size & { $anchorTop: number }>`
  position: fixed;
  z-index: 25;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 8px;
  border-radius: 10px;
  background-color: ${({ theme }) => theme.colors.secondary};
  border: 1px solid ${({ theme }) => theme.colors.gray};
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.45);
  left: 8px;
  right: 8px;
  bottom: calc(${({ $tabsHeight }) => $tabsHeight} + 8px);
  max-height: 55vh;
  overflow-y: auto;

  @media (min-width: ${({ $compactBelow }) => $compactBelow}) {
    left: calc(${({ $railWidth }) => $railWidth} + 8px);
    right: auto;
    bottom: auto;
    top: ${({ $anchorTop }) => $anchorTop}px;
    width: 220px;
    max-height: calc(100vh - ${({ $anchorTop }) => $anchorTop}px - 16px);
  }

  @media (min-width: ${({ $compactBelow }) => $compactBelow}) and (max-height: ${({ $denseBelow }) => $denseBelow}) {
    left: calc(${({ $denseRailWidth }) => $denseRailWidth} + 8px);
  }
`;

const SubmenuTitle = styled.span`
  padding: 6px 12px 8px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.gray};
`;

const SubmenuItem = styled.button<{ $active: boolean }>`
  width: 100%;
  text-align: left;
  padding: 10px 12px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: ${({ $active }) => ($active ? 700 : 500)};
  color: ${({ theme, $active }) => ($active ? getOnColor(theme, 'quaternary') : theme.colors.white)};
  background-color: ${({ theme, $active }) => ($active ? theme.colors.quaternary : 'transparent')};
  transition: background-color 0.15s ease;

  &:hover {
    background-color: ${({ theme, $active }) => ($active ? theme.colors.quaternary : theme.colors.tertiary)};
  }
`;
