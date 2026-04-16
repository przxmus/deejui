/**
* | output |
* | --- |
* | "Wait {seconds}s" |
*
* @param {Calibration_Wait_SecondsInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const calibration_wait_seconds: ((inputs: Calibration_Wait_SecondsInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Calibration_Wait_SecondsInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Calibration_Wait_SecondsInputs = {
    seconds: NonNullable<unknown>;
};
