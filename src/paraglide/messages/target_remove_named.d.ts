/**
* | output |
* | --- |
* | "Remove target {target}" |
*
* @param {Target_Remove_NamedInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_remove_named: ((inputs: Target_Remove_NamedInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Target_Remove_NamedInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Target_Remove_NamedInputs = {
    target: NonNullable<unknown>;
};
