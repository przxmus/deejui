/**
* | output |
* | --- |
* | "Display..." |
*
* @param {Target_Display_PlaceholderInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_display_placeholder: ((inputs?: Target_Display_PlaceholderInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Target_Display_PlaceholderInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Target_Display_PlaceholderInputs = {};
