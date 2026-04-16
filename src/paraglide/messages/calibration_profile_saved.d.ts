/**
* | output |
* | --- |
* | "Profile saved successfully. Hardware mapping is now active." |
*
* @param {Calibration_Profile_SavedInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const calibration_profile_saved: ((inputs?: Calibration_Profile_SavedInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Calibration_Profile_SavedInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Calibration_Profile_SavedInputs = {};
