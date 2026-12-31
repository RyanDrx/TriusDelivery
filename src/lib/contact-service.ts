/** Values of the contact form's "service" select. Keep in step with the options in contact.astro. */
export const SERVICE_VALUES = ['stat', 'scheduled', 'equipment', 'multiple', 'consultation'] as const;
export type ServiceValue = (typeof SERVICE_VALUES)[number];

/** The service a contact link asks for (`/contact/?service=stat`), or undefined when absent or unknown. */
export function serviceFromQuery(search: string): ServiceValue | undefined {
    const raw = new URLSearchParams(search).get('service');
    // Service pages and schema offers link with "routes"; the form's option is "scheduled".
    const value = raw === 'routes' ? 'scheduled' : raw;
    return SERVICE_VALUES.find((v) => v === value);
}
