type RouteParams = Record<string, string | number>;

export const fillRouteParam = (path: string, params: RouteParams): string => {
  return path.replace(/:([a-zA-Z0-9_]+)/g, (_, key: string) => {
    if (!(key in params)) {
      throw new Error(`Brak parametru ścieżki: :${key}`);
    } else {
      return encodeURIComponent(String(params[key]));
    }
  });
};
