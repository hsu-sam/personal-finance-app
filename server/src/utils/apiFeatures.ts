const EXCLUDED: readonly string[] = ["page", "sort", "limit", "fields"];
const MAX_LIMIT = 100;

type QueryString = {
  page?: string;
  sort?: string;
  limit?: string;
  fields?: string;
  [key: string]: string | string[] | Record<string, string | undefined> | undefined;
};

type APIFeaturesOptions = {
  filterable?: readonly string[];
  sortable?: readonly string[];
  defaultSort?: string;
};

interface ChainableQuery {
  find(filter: Filter): ChainableQuery;
  sort(sortBy: string): ChainableQuery;
  select(fields: string): ChainableQuery;
  skip(count: number): ChainableQuery;
  limit(count: number): ChainableQuery;
}

type Filter = Record<
  string,
  | string
  | { $in: string[] }
  | {
      $gte?: string;
      $gt?: string;
      $lte?: string;
      $lt?: string;
    }
>;

const parsePositiveInteger = (
  value: string | undefined,
  fallback: number,
  maximum = Number.MAX_SAFE_INTEGER,
): number => {
  if (!value || !/^\d+$/.test(value)) return fallback;

  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < 1) return fallback;

  return Math.min(parsed, maximum);
};

class APIFeatures {
  private readonly queryString: QueryString;
  private readonly filterable: readonly string[];
  private readonly sortable: readonly string[];
  private readonly defaultSort: string;
  query: ChainableQuery;

  constructor(
    query: ChainableQuery,
    queryString: QueryString,
    {
      filterable = [],
      sortable = [],
      defaultSort = "-createdAt",
    }: APIFeaturesOptions = {},
  ) {
    this.query = query;
    this.queryString = queryString;
    this.filterable = filterable;
    this.sortable = sortable;
    this.defaultSort = defaultSort;
  }

  filter(): this {
    const filter: Filter = {};

    for (const [key, value] of Object.entries(this.queryString)) {
      if (EXCLUDED.includes(key) || !this.filterable.includes(key)) continue;

      if (Array.isArray(value)) {
        filter[key] = { $in: value };
      } else if (value && typeof value === "object") {
        const ops: {
          $gte?: string;
          $gt?: string;
          $lte?: string;
          $lt?: string;
        } = {};

        for (const [op, v] of Object.entries(value)) {
          if (typeof v !== "string") continue;

          switch (op) {
            case "gte":
              ops.$gte = v;
              break;
            case "gt":
              ops.$gt = v;
              break;
            case "lte":
              ops.$lte = v;
              break;
            case "lt":
              ops.$lt = v;
              break;
          }
        }

        if (Object.keys(ops).length) filter[key] = ops;
      } else if (typeof value === "string") {
        filter[key] = value;
      }
    }

    this.query = this.query.find(filter);
    return this;
  }

  sort(): this {
    if (typeof this.queryString.sort !== "string") {
      this.query = this.query.sort(this.defaultSort);
      return this;
    }

    const sortBy = this.queryString.sort
      .split(",")
      .map((field) => field.trim())
      .filter((field) => field.length > 0)
      .filter((field) => {
        if (this.sortable.length === 0) return true;

        const fieldName = field.startsWith("-") ? field.slice(1) : field;
        return this.sortable.includes(fieldName);
      })
      .join(" ");

    this.query = this.query.sort(sortBy || this.defaultSort);
    return this;
  }

  limitFields(): this {
    if (typeof this.queryString.fields !== "string") {
      this.query = this.query.select("-__v");
      return this;
    }

    const fields = this.queryString.fields
      .split(",")
      .map((field) => field.trim())
      .filter((field) => field.length > 0 && !field.startsWith("+"))
      .join(" ");

    this.query = this.query.select(fields || "-__v");
    return this;
  }

  paginate(): this {
    const page = parsePositiveInteger(this.queryString.page, 1);
    const limit = parsePositiveInteger(
      this.queryString.limit,
      100,
      MAX_LIMIT,
    );

    this.query = this.query
      .skip((page - 1) * limit)
      .limit(limit);

    return this;
  }
}

export default APIFeatures;
