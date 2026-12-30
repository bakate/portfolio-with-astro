/**
 * The shape a language must follow to translate `Source`: the same keys, at
 * every depth, and as many items in each list. Only the words change.
 */
export type TranslationOf<Source> = Source extends string
  ? string
  : { readonly [Key in keyof Source]: TranslationOf<Source[Key]> };
