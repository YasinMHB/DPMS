import type {
  Entity,
  Me,
  Organization,
  Values,
  Portal,
  DocumentDto,
} from "@/services/api/types";
export type DialogField = {
  name: string;
  label: string;
  type?:
    | "text"
    | "password"
    | "email"
    | "date"
    | "datetime-local"
    | "textarea"
    | "select"
    | "checkbox";
  required?: boolean;
  options?: Array<{ value: string; label: string }>;
  value?: string | boolean;
};
export type DialogSpec = {
  title: string;
  fields: DialogField[];
  submit: string;
  action: (v: Values) => Promise<void>;
};
export type Context = {
  root: HTMLElement;
  portal: Portal | null;
  route: string;
  screen?: string;
  query: URLSearchParams;
  me: Me | null;
  organization: Organization | null;
  organizationRole?: string;
  permissions: string[];
  record: Entity | null;
  rows: Entity[];
  documents: DocumentDto[];
  selectedDocs: string[];
  page: number;
  cancelled: boolean;
  formFields: Array<[string, string]>;
  go: (path: string, extra?: Record<string, string>) => void;
  dialog: (spec: DialogSpec) => void;
  reload: () => Promise<void>;
};
