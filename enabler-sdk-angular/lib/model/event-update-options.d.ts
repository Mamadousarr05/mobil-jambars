export interface RemonteeType {
    label: string;
    requiredFields: FormField[];
}
export type FormField = 'type' | 'subject' | 'equipment' | 'description' | 'location' | 'site';
