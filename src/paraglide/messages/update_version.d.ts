/**
* | output |
* | --- |
* | "Version v{version}" |
*
* @param {Update_VersionInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const update_version: ((inputs: Update_VersionInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Update_VersionInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Update_VersionInputs = {
    version: NonNullable<unknown>;
};
