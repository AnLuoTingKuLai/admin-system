// 第三方依赖 无类型库声明

declare module '@arco-design/color' {
  export function generate(color: string, options?: { list?: boolean; dark?: boolean }): string[] | { dark: string[]; light: string[] };
  export function getRgbStr(color: string): string;
}

declare global {
  interface TMapLatLng {
    lat: number;
    lng: number;
  }

  interface TMapMarker {
    setGeometries(geometries: Array<{ id: string; position: TMapLatLng }>): void;
  }

  interface TMapInstance {
    setCenter(latLng: TMapLatLng): void;
    destroy?(): void;
  }

  interface TMapLatLngConstructor {
    new(lat: number, lng: number): TMapLatLng;
  }

  interface TMapMapConstructor {
    new(container: HTMLElement, options?: { center?: TMapLatLng; zoom?: number; viewMode?: string }): TMapInstance;
  }

  interface TMapMultiMarkerConstructor {
    new(options: { map: TMapInstance; geometries: Array<{ id: string; position: TMapLatLng }> }): TMapMarker;
  }

  interface TMapStatic {
    LatLng: TMapLatLngConstructor;
    Map: TMapMapConstructor;
    MultiMarker: TMapMultiMarkerConstructor;
  }

  interface Window {
    TMap?: TMapStatic;
  }
}

export {};
