import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock Leaflet as it requires a real DOM environment with window features not present in jsdom
vi.mock('leaflet', () => ({
  default: {
    Icon: {
      Default: {
        prototype: {},
        mergeOptions: vi.fn(),
      },
    },
    circle: vi.fn().mockReturnValue({
      addTo: vi.fn(),
    }),
    Map: vi.fn(),
  },
}));

// Mock react-leaflet
vi.mock('react-leaflet', () => ({
  MapContainer: ({ children }: any) => <div data-testid="map-container">{children}</div>,
  TileLayer: () => <div data-testid="tile-layer" />,
  Marker: ({ children }: any) => <div data-testid="marker">{children}</div>,
  Popup: ({ children }: any) => <div data-testid="popup">{children}</div>,
  useMap: () => ({
    zoomIn: vi.fn(),
    zoomOut: vi.fn(),
    locate: vi.fn(),
    on: vi.fn(),
    off: vi.fn(),
  }),
  ZoomControl: () => <div data-testid="zoom-control" />,
}));

// Mock react-leaflet-cluster
vi.mock('react-leaflet-cluster', () => ({
  default: ({ children }: any) => <div data-testid="marker-cluster">{children}</div>,
}));
