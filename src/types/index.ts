export type Row = {
  id: number;
  [key: string]: string | number;
};

export type Column = {
  id: string;
  header: string;
  width: number; // px
  accessor: (row: Row) => string | number;
};
