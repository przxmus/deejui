/**
* | output |
* | --- |
* | "Show all ({count})" |
*
* @param {Target_Show_All_CountInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_show_all_count: ((inputs: Target_Show_All_CountInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Target_Show_All_CountInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Target_Show_All_CountInputs = {
    count: NonNullable<unknown>;
};
