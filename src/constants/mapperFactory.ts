export function createLabelMapper<
  T extends readonly { key: string | number; name: string }[]
> (arr: T) {
  type Item = T[number];
  type Key = Item['key'];
  type Name = Item['name'];

  // 返回一个对象：key -> item
  const map: Record<Key, Item> = {} as Record<Key, Item>;

  arr.forEach((item) => {
    map[item.key as Key] = item;
  });

  // 返回映射表和一个函数获取 label，key 为空时返回 undefined
  return {
    map,
    getLabel: (key?: Key | null): Name | undefined => (key == null ? undefined : map[key]?.name)
  };
}
