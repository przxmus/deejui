/* eslint-disable */
import { getLocale, experimentalStaticLocale } from "../runtime.js"

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */
/** @typedef {{}} App_TitleInputs */
/** @typedef {{}} App_DescriptionInputs */
/** @typedef {{}} App_Logo_AltInputs */
/** @typedef {{}} Initializing_HardwareInputs */
/** @typedef {{}} Nav_ChannelsInputs */
/** @typedef {{}} Nav_ConfigurationInputs */
/** @typedef {{}} Sidebar_StatusInputs */
/** @typedef {{}} Sidebar_LiveInputs */
/** @typedef {{}} Sidebar_OfflineInputs */
/** @typedef {{}} Sidebar_PortInputs */
/** @typedef {{}} Sidebar_UnsetInputs */
/** @typedef {{}} Sidebar_ChannelsInputs */
/** @typedef {{ count: NonNullable<unknown> }} Sidebar_Active_CountInputs */
/** @typedef {{}} Sidebar_VersionInputs */
/** @typedef {{}} Device_DisconnectInputs */
/** @typedef {{}} Device_ConnectInputs */
/** @typedef {{}} System_AlertInputs */
/** @typedef {{}} Channels_TitleInputs */
/** @typedef {{}} Channels_DescriptionInputs */
/** @typedef {{}} Channels_CalibrateInputs */
/** @typedef {{}} Settings_TitleInputs */
/** @typedef {{}} Settings_DescriptionInputs */
/** @typedef {{}} Settings_System_BehaviorInputs */
/** @typedef {{}} Settings_Hardware_InterfaceInputs */
/** @typedef {{}} Settings_Language_SectionInputs */
/** @typedef {{}} Settings_Language_LabelInputs */
/** @typedef {{}} Settings_Language_DescriptionInputs */
/** @typedef {{}} Settings_Language_EnglishInputs */
/** @typedef {{}} Settings_Language_PolishInputs */
/** @typedef {{}} Settings_Launch_On_Boot_LabelInputs */
/** @typedef {{}} Settings_Launch_On_Boot_DescInputs */
/** @typedef {{}} Settings_Launch_Minimized_LabelInputs */
/** @typedef {{}} Settings_Launch_Minimized_DescInputs */
/** @typedef {{}} Settings_Invert_Sliders_LabelInputs */
/** @typedef {{}} Settings_Invert_Sliders_DescInputs */
/** @typedef {{}} Settings_Exponential_Volume_LabelInputs */
/** @typedef {{}} Settings_Exponential_Volume_DescInputs */
/** @typedef {{}} Settings_Communication_PortInputs */
/** @typedef {{}} Settings_ScanningInputs */
/** @typedef {{}} Settings_Select_PortInputs */
/** @typedef {{}} Settings_No_Port_SelectedInputs */
/** @typedef {{}} Settings_Baud_RateInputs */
/** @typedef {{}} Settings_Auto_Reconnect_LabelInputs */
/** @typedef {{}} Settings_Auto_Reconnect_DescInputs */
/** @typedef {{}} Settings_Unmapped_ExclusionsInputs */
/** @typedef {{}} Update_AvailableInputs */
/** @typedef {{ version: NonNullable<unknown> }} Update_VersionInputs */
/** @typedef {{}} Update_InstallingInputs */
/** @typedef {{ progress: NonNullable<unknown> }} Update_DownloadingInputs */
/** @typedef {{}} Update_UpdatingInputs */
/** @typedef {{}} Update_InstallInputs */
/** @typedef {{}} Calibration_TitleInputs */
/** @typedef {{}} Calibration_All_ChannelsInputs */
/** @typedef {{ number: NonNullable<unknown> }} Calibration_ChannelInputs */
/** @typedef {{}} Calibration_Await_MinInputs */
/** @typedef {{}} Calibration_Capture_MinInputs */
/** @typedef {{}} Calibration_Await_MaxInputs */
/** @typedef {{}} Calibration_Capture_MaxInputs */
/** @typedef {{}} Calibration_SavingInputs */
/** @typedef {{}} Calibration_CompleteInputs */
/** @typedef {{}} Calibration_Profile_SavedInputs */
/** @typedef {{}} Common_CloseInputs */
/** @typedef {{}} Common_CancelInputs */
/** @typedef {{ seconds: NonNullable<unknown> }} Calibration_Wait_SecondsInputs */
/** @typedef {{}} Calibration_Confirm_PositionInputs */
/** @typedef {{}} Channel_Name_PlaceholderInputs */
/** @typedef {{ number: NonNullable<unknown> }} Channel_Name_AriaInputs */
/** @typedef {{ number: NonNullable<unknown> }} Channel_Fallback_NameInputs */
/** @typedef {{}} Channel_Needs_CalibrationInputs */
/** @typedef {{}} Channel_RecalibrateInputs */
/** @typedef {{}} Channel_CalibrateInputs */
/** @typedef {{}} Channel_Output_LevelInputs */
/** @typedef {{}} Channel_Assigned_TargetsInputs */
/** @typedef {{}} Channel_UnassignedInputs */
/** @typedef {{}} Target_DisplayInputs */
/** @typedef {{}} Target_RemoveInputs */
/** @typedef {{ target: NonNullable<unknown> }} Target_Remove_NamedInputs */
/** @typedef {{}} Target_Show_Less_AssignedInputs */
/** @typedef {{}} Target_Show_All_AssignedInputs */
/** @typedef {{}} Target_Show_LessInputs */
/** @typedef {{}} Target_Show_AllInputs */
/** @typedef {{ count: NonNullable<unknown> }} Target_Show_All_CountInputs */
/** @typedef {{}} Target_LoadingInputs */
/** @typedef {{}} Target_Process_PlaceholderInputs */
/** @typedef {{}} Target_Select_ProcessInputs */
/** @typedef {{}} Target_Device_PlaceholderInputs */
/** @typedef {{}} Target_Select_DeviceInputs */
/** @typedef {{}} Target_Display_PlaceholderInputs */
/** @typedef {{}} Target_Select_DisplayInputs */
/** @typedef {{}} Target_Browse_ExecutableInputs */
/** @typedef {{}} Target_Browse_ExeInputs */
/** @typedef {{}} Target_Kind_ProcessInputs */
/** @typedef {{}} Target_Kind_MasterInputs */
/** @typedef {{}} Target_Kind_SystemInputs */
/** @typedef {{}} Target_Kind_CurrentInputs */
/** @typedef {{}} Target_Kind_UnmappedInputs */
/** @typedef {{}} Target_Kind_Input_DeviceInputs */
/** @typedef {{}} Target_Kind_Output_DeviceInputs */
/** @typedef {{}} Target_Kind_MonitorInputs */
/** @typedef {{}} Target_Kind_MicrophoneInputs */
import * as __en from "./en.js"
import * as __pl from "./pl.js"
/**
* | output |
* | --- |
* | "Deej UI" |
*
* @param {App_TitleInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const app_title = /** @type {((inputs?: App_TitleInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<App_TitleInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.app_title(inputs)
	return __pl.app_title(inputs)
});
/**
* | output |
* | --- |
* | "Very fast, ultra lightweight deej-style controller app for Windows: audio and more (including display brightness)." |
*
* @param {App_DescriptionInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const app_description = /** @type {((inputs?: App_DescriptionInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<App_DescriptionInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.app_description(inputs)
	return __pl.app_description(inputs)
});
/**
* | output |
* | --- |
* | "Deej UI logo" |
*
* @param {App_Logo_AltInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const app_logo_alt = /** @type {((inputs?: App_Logo_AltInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<App_Logo_AltInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.app_logo_alt(inputs)
	return __pl.app_logo_alt(inputs)
});
/**
* | output |
* | --- |
* | "Initializing hardware" |
*
* @param {Initializing_HardwareInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const initializing_hardware = /** @type {((inputs?: Initializing_HardwareInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Initializing_HardwareInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.initializing_hardware(inputs)
	return __pl.initializing_hardware(inputs)
});
/**
* | output |
* | --- |
* | "Channels" |
*
* @param {Nav_ChannelsInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const nav_channels = /** @type {((inputs?: Nav_ChannelsInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Nav_ChannelsInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.nav_channels(inputs)
	return __pl.nav_channels(inputs)
});
/**
* | output |
* | --- |
* | "Configuration" |
*
* @param {Nav_ConfigurationInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const nav_configuration = /** @type {((inputs?: Nav_ConfigurationInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Nav_ConfigurationInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.nav_configuration(inputs)
	return __pl.nav_configuration(inputs)
});
/**
* | output |
* | --- |
* | "Status" |
*
* @param {Sidebar_StatusInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const sidebar_status = /** @type {((inputs?: Sidebar_StatusInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Sidebar_StatusInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.sidebar_status(inputs)
	return __pl.sidebar_status(inputs)
});
/**
* | output |
* | --- |
* | "Live" |
*
* @param {Sidebar_LiveInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const sidebar_live = /** @type {((inputs?: Sidebar_LiveInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Sidebar_LiveInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.sidebar_live(inputs)
	return __pl.sidebar_live(inputs)
});
/**
* | output |
* | --- |
* | "Offline" |
*
* @param {Sidebar_OfflineInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const sidebar_offline = /** @type {((inputs?: Sidebar_OfflineInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Sidebar_OfflineInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.sidebar_offline(inputs)
	return __pl.sidebar_offline(inputs)
});
/**
* | output |
* | --- |
* | "Port" |
*
* @param {Sidebar_PortInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const sidebar_port = /** @type {((inputs?: Sidebar_PortInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Sidebar_PortInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.sidebar_port(inputs)
	return __pl.sidebar_port(inputs)
});
/**
* | output |
* | --- |
* | "Unset" |
*
* @param {Sidebar_UnsetInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const sidebar_unset = /** @type {((inputs?: Sidebar_UnsetInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Sidebar_UnsetInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.sidebar_unset(inputs)
	return __pl.sidebar_unset(inputs)
});
/**
* | output |
* | --- |
* | "Channels" |
*
* @param {Sidebar_ChannelsInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const sidebar_channels = /** @type {((inputs?: Sidebar_ChannelsInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Sidebar_ChannelsInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.sidebar_channels(inputs)
	return __pl.sidebar_channels(inputs)
});
/**
* | output |
* | --- |
* | "{count} active" |
*
* @param {Sidebar_Active_CountInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const sidebar_active_count = /** @type {((inputs: Sidebar_Active_CountInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Sidebar_Active_CountInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.sidebar_active_count(inputs)
	return __pl.sidebar_active_count(inputs)
});
/**
* | output |
* | --- |
* | "Version" |
*
* @param {Sidebar_VersionInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const sidebar_version = /** @type {((inputs?: Sidebar_VersionInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Sidebar_VersionInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.sidebar_version(inputs)
	return __pl.sidebar_version(inputs)
});
/**
* | output |
* | --- |
* | "Disconnect device" |
*
* @param {Device_DisconnectInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const device_disconnect = /** @type {((inputs?: Device_DisconnectInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Device_DisconnectInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.device_disconnect(inputs)
	return __pl.device_disconnect(inputs)
});
/**
* | output |
* | --- |
* | "Connect device" |
*
* @param {Device_ConnectInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const device_connect = /** @type {((inputs?: Device_ConnectInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Device_ConnectInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.device_connect(inputs)
	return __pl.device_connect(inputs)
});
/**
* | output |
* | --- |
* | "System alert" |
*
* @param {System_AlertInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const system_alert = /** @type {((inputs?: System_AlertInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<System_AlertInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.system_alert(inputs)
	return __pl.system_alert(inputs)
});
/**
* | output |
* | --- |
* | "Channels" |
*
* @param {Channels_TitleInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const channels_title = /** @type {((inputs?: Channels_TitleInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Channels_TitleInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.channels_title(inputs)
	return __pl.channels_title(inputs)
});
/**
* | output |
* | --- |
* | "Configure hardware slider mappings and calibration." |
*
* @param {Channels_DescriptionInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const channels_description = /** @type {((inputs?: Channels_DescriptionInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Channels_DescriptionInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.channels_description(inputs)
	return __pl.channels_description(inputs)
});
/**
* | output |
* | --- |
* | "Calibrate" |
*
* @param {Channels_CalibrateInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const channels_calibrate = /** @type {((inputs?: Channels_CalibrateInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Channels_CalibrateInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.channels_calibrate(inputs)
	return __pl.channels_calibrate(inputs)
});
/**
* | output |
* | --- |
* | "Configuration" |
*
* @param {Settings_TitleInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_title = /** @type {((inputs?: Settings_TitleInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_TitleInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.settings_title(inputs)
	return __pl.settings_title(inputs)
});
/**
* | output |
* | --- |
* | "Manage core system behavior and serial connectivity." |
*
* @param {Settings_DescriptionInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_description = /** @type {((inputs?: Settings_DescriptionInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_DescriptionInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.settings_description(inputs)
	return __pl.settings_description(inputs)
});
/**
* | output |
* | --- |
* | "System behavior" |
*
* @param {Settings_System_BehaviorInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_system_behavior = /** @type {((inputs?: Settings_System_BehaviorInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_System_BehaviorInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.settings_system_behavior(inputs)
	return __pl.settings_system_behavior(inputs)
});
/**
* | output |
* | --- |
* | "Hardware interface" |
*
* @param {Settings_Hardware_InterfaceInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_hardware_interface = /** @type {((inputs?: Settings_Hardware_InterfaceInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_Hardware_InterfaceInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.settings_hardware_interface(inputs)
	return __pl.settings_hardware_interface(inputs)
});
/**
* | output |
* | --- |
* | "Language" |
*
* @param {Settings_Language_SectionInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_language_section = /** @type {((inputs?: Settings_Language_SectionInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_Language_SectionInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.settings_language_section(inputs)
	return __pl.settings_language_section(inputs)
});
/**
* | output |
* | --- |
* | "App language" |
*
* @param {Settings_Language_LabelInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_language_label = /** @type {((inputs?: Settings_Language_LabelInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_Language_LabelInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.settings_language_label(inputs)
	return __pl.settings_language_label(inputs)
});
/**
* | output |
* | --- |
* | "The default language follows your system preference. Unsupported languages fall back to English." |
*
* @param {Settings_Language_DescriptionInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_language_description = /** @type {((inputs?: Settings_Language_DescriptionInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_Language_DescriptionInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.settings_language_description(inputs)
	return __pl.settings_language_description(inputs)
});
/**
* | output |
* | --- |
* | "English" |
*
* @param {Settings_Language_EnglishInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_language_english = /** @type {((inputs?: Settings_Language_EnglishInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_Language_EnglishInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.settings_language_english(inputs)
	return __pl.settings_language_english(inputs)
});
/**
* | output |
* | --- |
* | "Polish" |
*
* @param {Settings_Language_PolishInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_language_polish = /** @type {((inputs?: Settings_Language_PolishInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_Language_PolishInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.settings_language_polish(inputs)
	return __pl.settings_language_polish(inputs)
});
/**
* | output |
* | --- |
* | "Launch on system boot" |
*
* @param {Settings_Launch_On_Boot_LabelInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_launch_on_boot_label = /** @type {((inputs?: Settings_Launch_On_Boot_LabelInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_Launch_On_Boot_LabelInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.settings_launch_on_boot_label(inputs)
	return __pl.settings_launch_on_boot_label(inputs)
});
/**
* | output |
* | --- |
* | "Automatically start Deej UI when you log in." |
*
* @param {Settings_Launch_On_Boot_DescInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_launch_on_boot_desc = /** @type {((inputs?: Settings_Launch_On_Boot_DescInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_Launch_On_Boot_DescInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.settings_launch_on_boot_desc(inputs)
	return __pl.settings_launch_on_boot_desc(inputs)
});
/**
* | output |
* | --- |
* | "Launch minimized" |
*
* @param {Settings_Launch_Minimized_LabelInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_launch_minimized_label = /** @type {((inputs?: Settings_Launch_Minimized_LabelInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_Launch_Minimized_LabelInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.settings_launch_minimized_label(inputs)
	return __pl.settings_launch_minimized_label(inputs)
});
/**
* | output |
* | --- |
* | "Start silently in the system tray." |
*
* @param {Settings_Launch_Minimized_DescInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_launch_minimized_desc = /** @type {((inputs?: Settings_Launch_Minimized_DescInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_Launch_Minimized_DescInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.settings_launch_minimized_desc(inputs)
	return __pl.settings_launch_minimized_desc(inputs)
});
/**
* | output |
* | --- |
* | "Invert hardware sliders" |
*
* @param {Settings_Invert_Sliders_LabelInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_invert_sliders_label = /** @type {((inputs?: Settings_Invert_Sliders_LabelInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_Invert_Sliders_LabelInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.settings_invert_sliders_label(inputs)
	return __pl.settings_invert_sliders_label(inputs)
});
/**
* | output |
* | --- |
* | "Flip the read direction of incoming physical sliders." |
*
* @param {Settings_Invert_Sliders_DescInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_invert_sliders_desc = /** @type {((inputs?: Settings_Invert_Sliders_DescInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_Invert_Sliders_DescInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.settings_invert_sliders_desc(inputs)
	return __pl.settings_invert_sliders_desc(inputs)
});
/**
* | output |
* | --- |
* | "Exponential volume curve" |
*
* @param {Settings_Exponential_Volume_LabelInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_exponential_volume_label = /** @type {((inputs?: Settings_Exponential_Volume_LabelInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_Exponential_Volume_LabelInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.settings_exponential_volume_label(inputs)
	return __pl.settings_exponential_volume_label(inputs)
});
/**
* | output |
* | --- |
* | "Provides finer precision at lower volumes." |
*
* @param {Settings_Exponential_Volume_DescInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_exponential_volume_desc = /** @type {((inputs?: Settings_Exponential_Volume_DescInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_Exponential_Volume_DescInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.settings_exponential_volume_desc(inputs)
	return __pl.settings_exponential_volume_desc(inputs)
});
/**
* | output |
* | --- |
* | "Communication port" |
*
* @param {Settings_Communication_PortInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_communication_port = /** @type {((inputs?: Settings_Communication_PortInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_Communication_PortInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.settings_communication_port(inputs)
	return __pl.settings_communication_port(inputs)
});
/**
* | output |
* | --- |
* | "Scanning..." |
*
* @param {Settings_ScanningInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_scanning = /** @type {((inputs?: Settings_ScanningInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_ScanningInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.settings_scanning(inputs)
	return __pl.settings_scanning(inputs)
});
/**
* | output |
* | --- |
* | "Select port..." |
*
* @param {Settings_Select_PortInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_select_port = /** @type {((inputs?: Settings_Select_PortInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_Select_PortInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.settings_select_port(inputs)
	return __pl.settings_select_port(inputs)
});
/**
* | output |
* | --- |
* | "No port selected" |
*
* @param {Settings_No_Port_SelectedInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_no_port_selected = /** @type {((inputs?: Settings_No_Port_SelectedInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_No_Port_SelectedInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.settings_no_port_selected(inputs)
	return __pl.settings_no_port_selected(inputs)
});
/**
* | output |
* | --- |
* | "Baud rate" |
*
* @param {Settings_Baud_RateInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_baud_rate = /** @type {((inputs?: Settings_Baud_RateInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_Baud_RateInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.settings_baud_rate(inputs)
	return __pl.settings_baud_rate(inputs)
});
/**
* | output |
* | --- |
* | "Auto-reconnect" |
*
* @param {Settings_Auto_Reconnect_LabelInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_auto_reconnect_label = /** @type {((inputs?: Settings_Auto_Reconnect_LabelInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_Auto_Reconnect_LabelInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.settings_auto_reconnect_label(inputs)
	return __pl.settings_auto_reconnect_label(inputs)
});
/**
* | output |
* | --- |
* | "Attempt to recover connection upon dropout." |
*
* @param {Settings_Auto_Reconnect_DescInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_auto_reconnect_desc = /** @type {((inputs?: Settings_Auto_Reconnect_DescInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_Auto_Reconnect_DescInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.settings_auto_reconnect_desc(inputs)
	return __pl.settings_auto_reconnect_desc(inputs)
});
/**
* | output |
* | --- |
* | "Unmapped exclusions (one per line)" |
*
* @param {Settings_Unmapped_ExclusionsInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_unmapped_exclusions = /** @type {((inputs?: Settings_Unmapped_ExclusionsInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_Unmapped_ExclusionsInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.settings_unmapped_exclusions(inputs)
	return __pl.settings_unmapped_exclusions(inputs)
});
/**
* | output |
* | --- |
* | "Update available" |
*
* @param {Update_AvailableInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const update_available = /** @type {((inputs?: Update_AvailableInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Update_AvailableInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.update_available(inputs)
	return __pl.update_available(inputs)
});
/**
* | output |
* | --- |
* | "Version v{version}" |
*
* @param {Update_VersionInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const update_version = /** @type {((inputs: Update_VersionInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Update_VersionInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.update_version(inputs)
	return __pl.update_version(inputs)
});
/**
* | output |
* | --- |
* | "Installing update..." |
*
* @param {Update_InstallingInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const update_installing = /** @type {((inputs?: Update_InstallingInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Update_InstallingInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.update_installing(inputs)
	return __pl.update_installing(inputs)
});
/**
* | output |
* | --- |
* | "Downloading {progress}%" |
*
* @param {Update_DownloadingInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const update_downloading = /** @type {((inputs: Update_DownloadingInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Update_DownloadingInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.update_downloading(inputs)
	return __pl.update_downloading(inputs)
});
/**
* | output |
* | --- |
* | "Updating..." |
*
* @param {Update_UpdatingInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const update_updating = /** @type {((inputs?: Update_UpdatingInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Update_UpdatingInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.update_updating(inputs)
	return __pl.update_updating(inputs)
});
/**
* | output |
* | --- |
* | "Install update" |
*
* @param {Update_InstallInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const update_install = /** @type {((inputs?: Update_InstallInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Update_InstallInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.update_install(inputs)
	return __pl.update_install(inputs)
});
/**
* | output |
* | --- |
* | "Hardware calibration" |
*
* @param {Calibration_TitleInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const calibration_title = /** @type {((inputs?: Calibration_TitleInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Calibration_TitleInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.calibration_title(inputs)
	return __pl.calibration_title(inputs)
});
/**
* | output |
* | --- |
* | "All channels" |
*
* @param {Calibration_All_ChannelsInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const calibration_all_channels = /** @type {((inputs?: Calibration_All_ChannelsInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Calibration_All_ChannelsInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.calibration_all_channels(inputs)
	return __pl.calibration_all_channels(inputs)
});
/**
* | output |
* | --- |
* | "Channel {number}" |
*
* @param {Calibration_ChannelInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const calibration_channel = /** @type {((inputs: Calibration_ChannelInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Calibration_ChannelInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.calibration_channel(inputs)
	return __pl.calibration_channel(inputs)
});
/**
* | output |
* | --- |
* | "Move slider(s) to bottom, then confirm." |
*
* @param {Calibration_Await_MinInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const calibration_await_min = /** @type {((inputs?: Calibration_Await_MinInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Calibration_Await_MinInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.calibration_await_min(inputs)
	return __pl.calibration_await_min(inputs)
});
/**
* | output |
* | --- |
* | "Hold slider(s) at bottom..." |
*
* @param {Calibration_Capture_MinInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const calibration_capture_min = /** @type {((inputs?: Calibration_Capture_MinInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Calibration_Capture_MinInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.calibration_capture_min(inputs)
	return __pl.calibration_capture_min(inputs)
});
/**
* | output |
* | --- |
* | "Move slider(s) to top, then confirm." |
*
* @param {Calibration_Await_MaxInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const calibration_await_max = /** @type {((inputs?: Calibration_Await_MaxInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Calibration_Await_MaxInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.calibration_await_max(inputs)
	return __pl.calibration_await_max(inputs)
});
/**
* | output |
* | --- |
* | "Hold slider(s) at top..." |
*
* @param {Calibration_Capture_MaxInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const calibration_capture_max = /** @type {((inputs?: Calibration_Capture_MaxInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Calibration_Capture_MaxInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.calibration_capture_max(inputs)
	return __pl.calibration_capture_max(inputs)
});
/**
* | output |
* | --- |
* | "Finalizing profile..." |
*
* @param {Calibration_SavingInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const calibration_saving = /** @type {((inputs?: Calibration_SavingInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Calibration_SavingInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.calibration_saving(inputs)
	return __pl.calibration_saving(inputs)
});
/**
* | output |
* | --- |
* | "Calibration complete." |
*
* @param {Calibration_CompleteInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const calibration_complete = /** @type {((inputs?: Calibration_CompleteInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Calibration_CompleteInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.calibration_complete(inputs)
	return __pl.calibration_complete(inputs)
});
/**
* | output |
* | --- |
* | "Profile saved successfully. Hardware mapping is now active." |
*
* @param {Calibration_Profile_SavedInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const calibration_profile_saved = /** @type {((inputs?: Calibration_Profile_SavedInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Calibration_Profile_SavedInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.calibration_profile_saved(inputs)
	return __pl.calibration_profile_saved(inputs)
});
/**
* | output |
* | --- |
* | "Close" |
*
* @param {Common_CloseInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const common_close = /** @type {((inputs?: Common_CloseInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Common_CloseInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.common_close(inputs)
	return __pl.common_close(inputs)
});
/**
* | output |
* | --- |
* | "Cancel" |
*
* @param {Common_CancelInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const common_cancel = /** @type {((inputs?: Common_CancelInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Common_CancelInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.common_cancel(inputs)
	return __pl.common_cancel(inputs)
});
/**
* | output |
* | --- |
* | "Wait {seconds}s" |
*
* @param {Calibration_Wait_SecondsInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const calibration_wait_seconds = /** @type {((inputs: Calibration_Wait_SecondsInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Calibration_Wait_SecondsInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.calibration_wait_seconds(inputs)
	return __pl.calibration_wait_seconds(inputs)
});
/**
* | output |
* | --- |
* | "Confirm position" |
*
* @param {Calibration_Confirm_PositionInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const calibration_confirm_position = /** @type {((inputs?: Calibration_Confirm_PositionInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Calibration_Confirm_PositionInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.calibration_confirm_position(inputs)
	return __pl.calibration_confirm_position(inputs)
});
/**
* | output |
* | --- |
* | "Channel name" |
*
* @param {Channel_Name_PlaceholderInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const channel_name_placeholder = /** @type {((inputs?: Channel_Name_PlaceholderInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Channel_Name_PlaceholderInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.channel_name_placeholder(inputs)
	return __pl.channel_name_placeholder(inputs)
});
/**
* | output |
* | --- |
* | "Channel name {number}" |
*
* @param {Channel_Name_AriaInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const channel_name_aria = /** @type {((inputs: Channel_Name_AriaInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Channel_Name_AriaInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.channel_name_aria(inputs)
	return __pl.channel_name_aria(inputs)
});
/**
* | output |
* | --- |
* | "Channel {number}" |
*
* @param {Channel_Fallback_NameInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const channel_fallback_name = /** @type {((inputs: Channel_Fallback_NameInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Channel_Fallback_NameInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.channel_fallback_name(inputs)
	return __pl.channel_fallback_name(inputs)
});
/**
* | output |
* | --- |
* | "Needs calibration" |
*
* @param {Channel_Needs_CalibrationInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const channel_needs_calibration = /** @type {((inputs?: Channel_Needs_CalibrationInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Channel_Needs_CalibrationInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.channel_needs_calibration(inputs)
	return __pl.channel_needs_calibration(inputs)
});
/**
* | output |
* | --- |
* | "Recalibrate channel" |
*
* @param {Channel_RecalibrateInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const channel_recalibrate = /** @type {((inputs?: Channel_RecalibrateInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Channel_RecalibrateInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.channel_recalibrate(inputs)
	return __pl.channel_recalibrate(inputs)
});
/**
* | output |
* | --- |
* | "Calibrate channel" |
*
* @param {Channel_CalibrateInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const channel_calibrate = /** @type {((inputs?: Channel_CalibrateInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Channel_CalibrateInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.channel_calibrate(inputs)
	return __pl.channel_calibrate(inputs)
});
/**
* | output |
* | --- |
* | "Output level" |
*
* @param {Channel_Output_LevelInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const channel_output_level = /** @type {((inputs?: Channel_Output_LevelInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Channel_Output_LevelInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.channel_output_level(inputs)
	return __pl.channel_output_level(inputs)
});
/**
* | output |
* | --- |
* | "Assigned targets" |
*
* @param {Channel_Assigned_TargetsInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const channel_assigned_targets = /** @type {((inputs?: Channel_Assigned_TargetsInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Channel_Assigned_TargetsInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.channel_assigned_targets(inputs)
	return __pl.channel_assigned_targets(inputs)
});
/**
* | output |
* | --- |
* | "Unassigned" |
*
* @param {Channel_UnassignedInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const channel_unassigned = /** @type {((inputs?: Channel_UnassignedInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Channel_UnassignedInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.channel_unassigned(inputs)
	return __pl.channel_unassigned(inputs)
});
/**
* | output |
* | --- |
* | "Display" |
*
* @param {Target_DisplayInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_display = /** @type {((inputs?: Target_DisplayInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_DisplayInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.target_display(inputs)
	return __pl.target_display(inputs)
});
/**
* | output |
* | --- |
* | "Remove target" |
*
* @param {Target_RemoveInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_remove = /** @type {((inputs?: Target_RemoveInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_RemoveInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.target_remove(inputs)
	return __pl.target_remove(inputs)
});
/**
* | output |
* | --- |
* | "Remove target {target}" |
*
* @param {Target_Remove_NamedInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_remove_named = /** @type {((inputs: Target_Remove_NamedInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_Remove_NamedInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.target_remove_named(inputs)
	return __pl.target_remove_named(inputs)
});
/**
* | output |
* | --- |
* | "Show less assigned targets" |
*
* @param {Target_Show_Less_AssignedInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_show_less_assigned = /** @type {((inputs?: Target_Show_Less_AssignedInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_Show_Less_AssignedInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.target_show_less_assigned(inputs)
	return __pl.target_show_less_assigned(inputs)
});
/**
* | output |
* | --- |
* | "Show all assigned targets" |
*
* @param {Target_Show_All_AssignedInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_show_all_assigned = /** @type {((inputs?: Target_Show_All_AssignedInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_Show_All_AssignedInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.target_show_all_assigned(inputs)
	return __pl.target_show_all_assigned(inputs)
});
/**
* | output |
* | --- |
* | "Show less" |
*
* @param {Target_Show_LessInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_show_less = /** @type {((inputs?: Target_Show_LessInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_Show_LessInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.target_show_less(inputs)
	return __pl.target_show_less(inputs)
});
/**
* | output |
* | --- |
* | "Show all" |
*
* @param {Target_Show_AllInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_show_all = /** @type {((inputs?: Target_Show_AllInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_Show_AllInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.target_show_all(inputs)
	return __pl.target_show_all(inputs)
});
/**
* | output |
* | --- |
* | "Show all ({count})" |
*
* @param {Target_Show_All_CountInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_show_all_count = /** @type {((inputs: Target_Show_All_CountInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_Show_All_CountInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.target_show_all_count(inputs)
	return __pl.target_show_all_count(inputs)
});
/**
* | output |
* | --- |
* | "Loading..." |
*
* @param {Target_LoadingInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_loading = /** @type {((inputs?: Target_LoadingInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_LoadingInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.target_loading(inputs)
	return __pl.target_loading(inputs)
});
/**
* | output |
* | --- |
* | "Process..." |
*
* @param {Target_Process_PlaceholderInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_process_placeholder = /** @type {((inputs?: Target_Process_PlaceholderInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_Process_PlaceholderInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.target_process_placeholder(inputs)
	return __pl.target_process_placeholder(inputs)
});
/**
* | output |
* | --- |
* | "Select process" |
*
* @param {Target_Select_ProcessInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_select_process = /** @type {((inputs?: Target_Select_ProcessInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_Select_ProcessInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.target_select_process(inputs)
	return __pl.target_select_process(inputs)
});
/**
* | output |
* | --- |
* | "Device..." |
*
* @param {Target_Device_PlaceholderInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_device_placeholder = /** @type {((inputs?: Target_Device_PlaceholderInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_Device_PlaceholderInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.target_device_placeholder(inputs)
	return __pl.target_device_placeholder(inputs)
});
/**
* | output |
* | --- |
* | "Select device" |
*
* @param {Target_Select_DeviceInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_select_device = /** @type {((inputs?: Target_Select_DeviceInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_Select_DeviceInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.target_select_device(inputs)
	return __pl.target_select_device(inputs)
});
/**
* | output |
* | --- |
* | "Display..." |
*
* @param {Target_Display_PlaceholderInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_display_placeholder = /** @type {((inputs?: Target_Display_PlaceholderInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_Display_PlaceholderInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.target_display_placeholder(inputs)
	return __pl.target_display_placeholder(inputs)
});
/**
* | output |
* | --- |
* | "Select display" |
*
* @param {Target_Select_DisplayInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_select_display = /** @type {((inputs?: Target_Select_DisplayInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_Select_DisplayInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.target_select_display(inputs)
	return __pl.target_select_display(inputs)
});
/**
* | output |
* | --- |
* | "Browse executable file" |
*
* @param {Target_Browse_ExecutableInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_browse_executable = /** @type {((inputs?: Target_Browse_ExecutableInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_Browse_ExecutableInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.target_browse_executable(inputs)
	return __pl.target_browse_executable(inputs)
});
/**
* | output |
* | --- |
* | "Browse .exe" |
*
* @param {Target_Browse_ExeInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_browse_exe = /** @type {((inputs?: Target_Browse_ExeInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_Browse_ExeInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.target_browse_exe(inputs)
	return __pl.target_browse_exe(inputs)
});
/**
* | output |
* | --- |
* | "Process (.exe)" |
*
* @param {Target_Kind_ProcessInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_kind_process = /** @type {((inputs?: Target_Kind_ProcessInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_Kind_ProcessInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.target_kind_process(inputs)
	return __pl.target_kind_process(inputs)
});
/**
* | output |
* | --- |
* | "Master" |
*
* @param {Target_Kind_MasterInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_kind_master = /** @type {((inputs?: Target_Kind_MasterInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_Kind_MasterInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.target_kind_master(inputs)
	return __pl.target_kind_master(inputs)
});
/**
* | output |
* | --- |
* | "System" |
*
* @param {Target_Kind_SystemInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_kind_system = /** @type {((inputs?: Target_Kind_SystemInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_Kind_SystemInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.target_kind_system(inputs)
	return __pl.target_kind_system(inputs)
});
/**
* | output |
* | --- |
* | "Current window" |
*
* @param {Target_Kind_CurrentInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_kind_current = /** @type {((inputs?: Target_Kind_CurrentInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_Kind_CurrentInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.target_kind_current(inputs)
	return __pl.target_kind_current(inputs)
});
/**
* | output |
* | --- |
* | "Unmapped apps" |
*
* @param {Target_Kind_UnmappedInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_kind_unmapped = /** @type {((inputs?: Target_Kind_UnmappedInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_Kind_UnmappedInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.target_kind_unmapped(inputs)
	return __pl.target_kind_unmapped(inputs)
});
/**
* | output |
* | --- |
* | "Input device" |
*
* @param {Target_Kind_Input_DeviceInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_kind_input_device = /** @type {((inputs?: Target_Kind_Input_DeviceInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_Kind_Input_DeviceInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.target_kind_input_device(inputs)
	return __pl.target_kind_input_device(inputs)
});
/**
* | output |
* | --- |
* | "Output device" |
*
* @param {Target_Kind_Output_DeviceInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_kind_output_device = /** @type {((inputs?: Target_Kind_Output_DeviceInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_Kind_Output_DeviceInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.target_kind_output_device(inputs)
	return __pl.target_kind_output_device(inputs)
});
/**
* | output |
* | --- |
* | "Display brightness" |
*
* @param {Target_Kind_MonitorInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_kind_monitor = /** @type {((inputs?: Target_Kind_MonitorInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_Kind_MonitorInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.target_kind_monitor(inputs)
	return __pl.target_kind_monitor(inputs)
});
/**
* | output |
* | --- |
* | "Microphone" |
*
* @param {Target_Kind_MicrophoneInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_kind_microphone = /** @type {((inputs?: Target_Kind_MicrophoneInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_Kind_MicrophoneInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.target_kind_microphone(inputs)
	return __pl.target_kind_microphone(inputs)
});