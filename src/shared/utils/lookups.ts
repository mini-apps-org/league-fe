export interface LookupOption {
  value: string;
  label: string;
}

// A select's options under an optional heading; a flat list is one group without a label.
export interface LookupGroup {
  id: string;
  label?: string;
  options: LookupOption[];
}
