/**
* | output |
* | --- |
* | "Channel {number}" |
*
* @param {Channel_Fallback_NameInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const channel_fallback_name: ((inputs: Channel_Fallback_NameInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Channel_Fallback_NameInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Channel_Fallback_NameInputs = {
    number: NonNullable<unknown>;
};
