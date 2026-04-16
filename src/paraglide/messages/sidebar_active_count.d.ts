/**
* | output |
* | --- |
* | "{count} active" |
*
* @param {Sidebar_Active_CountInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const sidebar_active_count: ((inputs: Sidebar_Active_CountInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Sidebar_Active_CountInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Sidebar_Active_CountInputs = {
    count: NonNullable<unknown>;
};
