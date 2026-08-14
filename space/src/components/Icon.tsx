import React from 'react';
import Svg, { Circle, Line, Path, Polygon, Rect } from 'react-native-svg';
import { color as colors } from '../theme/tokens';

export type IconName =
  | 'play'
  | 'pause'
  | 'stop'
  | 'skip-next'
  | 'skip-prev'
  | 'close'
  | 'check'
  | 'chevron-right'
  | 'chevron-left'
  | 'chevron-down'
  | 'chevron-up'
  | 'plus'
  | 'minus'
  | 'search'
  | 'star'
  | 'star-outline'
  | 'layers'
  | 'volume'
  | 'mute'
  | 'crossfade'
  | 'sliders'
  | 'import'
  | 'edit'
  | 'trash'
  | 'drag-handle'
  | 'warning'
  | 'key'
  | 'clock'
  | 'list'
  | 'scene'
  | 'folder'
  | 'perform'
  | 'copy'
  | 'more'
  | 'mic-off'
  | 'device';

interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
}

export function Icon({ name, size = 20, color = colors.textPrimary, strokeWidth = 1.8 }: IconProps) {
  const common = { stroke: color, strokeWidth, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {renderIcon(name, common, color)}
    </Svg>
  );
}

function renderIcon(name: IconName, common: any, color: string) {
  switch (name) {
    case 'play':
      return <Polygon points="7,5 19,12 7,19" fill={color} stroke="none" />;
    case 'pause':
      return (
        <>
          <Rect x="6" y="5" width="4" height="14" rx="1" fill={color} stroke="none" />
          <Rect x="14" y="5" width="4" height="14" rx="1" fill={color} stroke="none" />
        </>
      );
    case 'stop':
      return <Rect x="6" y="6" width="12" height="12" rx="2" fill={color} stroke="none" />;
    case 'skip-next':
      return (
        <>
          <Polygon points="6,5 16,12 6,19" fill={color} stroke="none" />
          <Line x1="18" y1="5" x2="18" y2="19" {...common} />
        </>
      );
    case 'skip-prev':
      return (
        <>
          <Polygon points="18,5 8,12 18,19" fill={color} stroke="none" />
          <Line x1="6" y1="5" x2="6" y2="19" {...common} />
        </>
      );
    case 'close':
      return (
        <>
          <Line x1="6" y1="6" x2="18" y2="18" {...common} />
          <Line x1="18" y1="6" x2="6" y2="18" {...common} />
        </>
      );
    case 'check':
      return <Path d="M5 12.5L10 17L19 7" {...common} />;
    case 'chevron-right':
      return <Path d="M9 5l7 7-7 7" {...common} />;
    case 'chevron-left':
      return <Path d="M15 5l-7 7 7 7" {...common} />;
    case 'chevron-down':
      return <Path d="M5 9l7 7 7-7" {...common} />;
    case 'chevron-up':
      return <Path d="M5 15l7-7 7 7" {...common} />;
    case 'plus':
      return (
        <>
          <Line x1="12" y1="5" x2="12" y2="19" {...common} />
          <Line x1="5" y1="12" x2="19" y2="12" {...common} />
        </>
      );
    case 'minus':
      return <Line x1="5" y1="12" x2="19" y2="12" {...common} />;
    case 'search':
      return (
        <>
          <Circle cx="11" cy="11" r="6.5" {...common} />
          <Line x1="16" y1="16" x2="20.5" y2="20.5" {...common} />
        </>
      );
    case 'star':
      return (
        <Polygon
          points="12,3 14.9,9.6 22,10.3 16.7,15 18.3,22 12,18.3 5.7,22 7.3,15 2,10.3 9.1,9.6"
          fill={color}
          stroke="none"
        />
      );
    case 'star-outline':
      return (
        <Polygon
          points="12,3 14.9,9.6 22,10.3 16.7,15 18.3,22 12,18.3 5.7,22 7.3,15 2,10.3 9.1,9.6"
          {...common}
        />
      );
    case 'layers':
      return (
        <>
          <Polygon points="12,3 21,8 12,13 3,8" {...common} />
          <Path d="M3 13l9 5 9-5" {...common} />
          <Path d="M3 17.5l9 5 9-5" {...common} opacity={0.5} />
        </>
      );
    case 'volume':
      return (
        <>
          <Path d="M4 9v6h4l5 4V5L8 9H4z" {...common} />
          <Path d="M16.5 9a4 4 0 010 6" {...common} />
          <Path d="M19 6.5a8 8 0 010 11" {...common} opacity={0.6} />
        </>
      );
    case 'mute':
      return (
        <>
          <Path d="M4 9v6h4l5 4V5L8 9H4z" {...common} />
          <Line x1="16" y1="9" x2="21" y2="15" {...common} />
          <Line x1="21" y1="9" x2="16" y2="15" {...common} />
        </>
      );
    case 'crossfade':
      return (
        <>
          <Path d="M3 18c4-10 8 8 12-2" {...common} />
          <Path d="M9 18c4-10 8 8 12-2" {...common} opacity={0.45} />
        </>
      );
    case 'sliders':
      return (
        <>
          <Line x1="5" y1="5" x2="5" y2="19" {...common} />
          <Circle cx="5" cy="10" r="2" fill={color} stroke="none" />
          <Line x1="12" y1="5" x2="12" y2="19" {...common} />
          <Circle cx="12" cy="15" r="2" fill={color} stroke="none" />
          <Line x1="19" y1="5" x2="19" y2="19" {...common} />
          <Circle cx="19" cy="8" r="2" fill={color} stroke="none" />
        </>
      );
    case 'import':
      return (
        <>
          <Path d="M12 4v11" {...common} />
          <Path d="M7.5 10.5L12 15l4.5-4.5" {...common} />
          <Path d="M4 19h16" {...common} />
        </>
      );
    case 'edit':
      return (
        <>
          <Path d="M4 20l1-4 11-11 3 3-11 11-4 1z" {...common} />
          <Line x1="14" y1="6" x2="18" y2="10" {...common} />
        </>
      );
    case 'trash':
      return (
        <>
          <Path d="M5 7h14" {...common} />
          <Path d="M9 7V5a1 1 0 011-1h4a1 1 0 011 1v2" {...common} />
          <Path d="M7 7l1 13h8l1-13" {...common} />
        </>
      );
    case 'drag-handle':
      return (
        <>
          <Line x1="4" y1="8" x2="20" y2="8" {...common} />
          <Line x1="4" y1="12" x2="20" y2="12" {...common} />
          <Line x1="4" y1="16" x2="20" y2="16" {...common} />
        </>
      );
    case 'warning':
      return (
        <>
          <Path d="M12 3l10 18H2L12 3z" {...common} />
          <Line x1="12" y1="10" x2="12" y2="14.5" {...common} />
          <Circle cx="12" cy="17.3" r="0.6" fill={color} stroke="none" />
        </>
      );
    case 'key':
      return (
        <>
          <Circle cx="8" cy="15" r="4" {...common} />
          <Line x1="11" y1="12" x2="20" y2="3" {...common} />
          <Line x1="16" y1="7" x2="19" y2="10" {...common} />
          <Line x1="18.5" y1="4.5" x2="21" y2="7" {...common} />
        </>
      );
    case 'clock':
      return (
        <>
          <Circle cx="12" cy="12" r="8.5" {...common} />
          <Line x1="12" y1="7" x2="12" y2="12.5" {...common} />
          <Line x1="12" y1="12.5" x2="15.5" y2="14.5" {...common} />
        </>
      );
    case 'list':
      return (
        <>
          <Line x1="8" y1="6" x2="20" y2="6" {...common} />
          <Line x1="8" y1="12" x2="20" y2="12" {...common} />
          <Line x1="8" y1="18" x2="20" y2="18" {...common} />
          <Circle cx="4" cy="6" r="1.2" fill={color} stroke="none" />
          <Circle cx="4" cy="12" r="1.2" fill={color} stroke="none" />
          <Circle cx="4" cy="18" r="1.2" fill={color} stroke="none" />
        </>
      );
    case 'scene':
      return (
        <>
          <Circle cx="12" cy="12" r="3" {...common} />
          <Circle cx="12" cy="12" r="8" {...common} opacity={0.5} />
        </>
      );
    case 'folder':
      return <Path d="M3 7a1 1 0 011-1h5l2 2h9a1 1 0 011 1v9a1 1 0 01-1 1H4a1 1 0 01-1-1V7z" {...common} />;
    case 'perform':
      return (
        <Path d="M2 12h3l2-7 3 14 3-11 2 4h5" {...common} />
      );
    case 'copy':
      return (
        <>
          <Rect x="8" y="8" width="12" height="12" rx="2" {...common} />
          <Path d="M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3" {...common} />
        </>
      );
    case 'more':
      return (
        <>
          <Circle cx="5" cy="12" r="1.4" fill={color} stroke="none" />
          <Circle cx="12" cy="12" r="1.4" fill={color} stroke="none" />
          <Circle cx="19" cy="12" r="1.4" fill={color} stroke="none" />
        </>
      );
    case 'mic-off':
      return (
        <>
          <Path d="M9 5a3 3 0 016 0v6a3 3 0 01-.4 1.5" {...common} />
          <Path d="M7 11a5 5 0 007.7 4.2" {...common} />
          <Line x1="12" y1="18" x2="12" y2="21" {...common} />
          <Line x1="4" y1="4" x2="20" y2="20" {...common} />
        </>
      );
    case 'device':
      return (
        <>
          <Rect x="5" y="3" width="14" height="18" rx="2" {...common} />
          <Line x1="10" y1="18" x2="14" y2="18" {...common} />
        </>
      );
    default:
      return null;
  }
}
