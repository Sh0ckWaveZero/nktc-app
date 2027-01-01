interface KeyedEntry<T> {
  key: string;
  value: T;
}

/** Adds a React key to records that have no id. Entries with the same content get a running number to stay unique. */
export const withContentKeys = <T>(values: readonly T[], getContent: (value: T) => string): KeyedEntry<T>[] => {
  const counts = new Map<string, number>();

  return values.map((value) => {
    const content = getContent(value);
    const occurrence = (counts.get(content) ?? 0) + 1;
    counts.set(content, occurrence);

    return { key: `${content}#${occurrence}`, value };
  });
};
