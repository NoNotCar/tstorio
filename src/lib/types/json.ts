export type Json =
  null | string | boolean | number | Json[] | { [key: string]: JSON };

export type JsonObject = { [key: string]: JSON };
