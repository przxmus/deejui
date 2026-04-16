/**
* | output |
* | --- |
* | "System alert" |
*
* @param {System_AlertInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const system_alert: ((inputs?: System_AlertInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<System_AlertInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type System_AlertInputs = {};
