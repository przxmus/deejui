/**
* | output |
* | --- |
* | "Channel name {number}" |
*
* @param {Channel_Name_AriaInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const channel_name_aria: ((inputs: Channel_Name_AriaInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Channel_Name_AriaInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Channel_Name_AriaInputs = {
    number: NonNullable<unknown>;
};
