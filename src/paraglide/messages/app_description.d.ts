/**
* | output |
* | --- |
* | "Very fast, ultra lightweight deej-style controller app for Windows: audio and more (including display brightness)." |
*
* @param {App_DescriptionInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const app_description: ((inputs?: App_DescriptionInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<App_DescriptionInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type App_DescriptionInputs = {};
