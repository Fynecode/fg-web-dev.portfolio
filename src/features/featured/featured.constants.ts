import type { FeaturedProjectServiceType } from
    "./featured.types";

export const MAX_MEDIA_FILE_SIZE =
    15 * 1024 * 1024;

export const SERVICE_TYPE_LABELS: Record<
    FeaturedProjectServiceType,
    string
> = {

    business_website: "Business Website",

    internal_tool: "Internal Business Tool",

    automated_workflow: "Workflow Automation"

};