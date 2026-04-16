/**
* | output |
* | --- |
* | "Microphone" |
*
* @param {Target_Kind_MicrophoneInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_kind_microphone: ((inputs?: Target_Kind_MicrophoneInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Target_Kind_MicrophoneInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Target_Kind_MicrophoneInputs = {};
