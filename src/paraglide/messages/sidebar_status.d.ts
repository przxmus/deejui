/**
* | output |
* | --- |
* | "Status" |
*
* @param {Sidebar_StatusInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const sidebar_status: ((inputs?: Sidebar_StatusInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Sidebar_StatusInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Sidebar_StatusInputs = {};
